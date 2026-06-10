import 'dotenv/config';
import { Client, GatewayIntentBits, Collection, REST, Routes, ChatInputCommandInteraction } from 'discord.js';
import fs from 'fs';
import path from 'path';
import { Command } from './types';

const token = process.env.BOT_TOKEN!;
const clientId = process.env.CLIENT_ID!;
const guildId = process.env.GUILD_ID!;

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const commands = new Collection<string, Command>();

// 커맨드 파일 자동 로딩
const commandsDir = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsDir).filter(f => f.endsWith('.ts') || f.endsWith('.js'));

for (const file of commandFiles) {
  const mod = require(path.join(commandsDir, file)) as { command: Command };
  commands.set(mod.command.data.name, mod.command);
}

// 슬래시 커맨드 등록
const rest = new REST().setToken(token);
(async () => {
  const body = [...commands.values()].map(c => c.data.toJSON());
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body });
  console.log(`✅ ${body.length}개 슬래시 커맨드 등록 완료`);
})();

client.once('ready', () => {
  console.log(`🤖 ${client.user!.tag} 봇 준비 완료`);
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  const cmd = commands.get(interaction.commandName);
  if (!cmd) return;
  try {
    await cmd.execute(interaction as ChatInputCommandInteraction);
  } catch (err) {
    console.error(err);
    const msg = { content: '❌ 커맨드 실행 중 오류가 발생했습니다.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(msg);
    } else {
      await interaction.reply(msg);
    }
  }
});

client.login(token);
