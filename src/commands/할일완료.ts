import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { readData, writeData } from '../utils/storage';
import { TodoItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('할일완료')
    .setDescription('특정 TODO를 완료 처리합니다')
    .addStringOption(o => o.setName('id').setDescription('완료할 TODO의 ID').setRequired(true)) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const id = interaction.options.getString('id', true);
    const todos = readData<TodoItem>('todos.json');
    const index = todos.findIndex(t => t.id === id);

    if (index === -1) {
      await interaction.reply({ content: `❌ ID \`${id}\`에 해당하는 TODO를 찾을 수 없습니다.`, ephemeral: true });
      return;
    }

    if (todos[index].status === 'done') {
      await interaction.reply({ content: `⚠️ 이미 완료된 TODO입니다. (\`${id}\`)`, ephemeral: true });
      return;
    }

    const now = new Date().toISOString();
    todos[index].status = 'done';
    todos[index].completedAt = now;
    writeData('todos.json', todos);

    const item = todos[index];
    const embed = new EmbedBuilder()
      .setTitle('✅ 할 일 완료됨')
      .setColor(0x2ecc71)
      .addFields(
        { name: 'ID', value: `\`${item.id}\`` },
        { name: '내용', value: item.content },
        { name: '완료 시각', value: now },
      );

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
