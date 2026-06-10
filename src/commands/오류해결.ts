import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { readData, writeData } from '../utils/storage';
import { ErrorItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('오류해결')
    .setDescription('특정 오류를 해결 처리합니다')
    .addStringOption(o => o.setName('id').setDescription('해결할 오류의 ID').setRequired(true)) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const id = interaction.options.getString('id', true);
    const errors = readData<ErrorItem>('errors.json');
    const index = errors.findIndex(e => e.id === id);

    if (index === -1) {
      await interaction.reply({ content: `❌ ID \`${id}\`에 해당하는 오류를 찾을 수 없습니다.`, ephemeral: true });
      return;
    }

    if (errors[index].status === 'resolved') {
      await interaction.reply({ content: `⚠️ 이미 해결된 오류입니다. (\`${id}\`)`, ephemeral: true });
      return;
    }

    const now = new Date().toISOString();
    errors[index].status = 'resolved';
    errors[index].resolvedAt = now;
    writeData('errors.json', errors);

    const item = errors[index];
    const embed = new EmbedBuilder()
      .setTitle('✅ 오류 해결됨')
      .setColor(0x2ecc71)
      .addFields(
        { name: 'ID', value: `\`${item.id}\`` },
        { name: '제목', value: item.title },
        { name: '해결 시각', value: now },
      );

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
