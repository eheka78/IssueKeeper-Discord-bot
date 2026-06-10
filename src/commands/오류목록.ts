import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { readData } from '../utils/storage';
import { ErrorItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('오류목록')
    .setDescription('등록된 오류 목록을 조회합니다')
    .addStringOption(o =>
      o.setName('상태')
        .setDescription('조회할 상태 (기본: 전체)')
        .addChoices(
          { name: '전체', value: '전체' },
          { name: '미해결', value: '미해결' },
          { name: '해결됨', value: '해결됨' },
        )
    ) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const filter = interaction.options.getString('상태') ?? '전체';
    let errors = readData<ErrorItem>('errors.json');

    if (filter === '미해결') errors = errors.filter(e => e.status === 'open');
    else if (filter === '해결됨') errors = errors.filter(e => e.status === 'resolved');

    if (errors.length === 0) {
      await interaction.reply({ content: `조회 결과가 없습니다. (상태: ${filter})`, ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle(`🐛 오류 목록 — ${filter}`)
      .setColor(0x3498db)
      .setDescription(
        errors.map(e =>
          `\`${e.id}\`\n**${e.title}** | ${e.status === 'open' ? '미해결' : '해결됨'} | ${e.reportedBy} | ${e.createdAt.slice(0, 10)}`
        ).join('\n\n')
      );

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
