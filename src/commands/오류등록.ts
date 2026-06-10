import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { v4 as uuidv4 } from 'uuid';
import { readData, writeData } from '../utils/storage';
import { ErrorItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('오류등록')
    .setDescription('오류를 새로 등록합니다')
    .addStringOption(o => o.setName('제목').setDescription('오류 한 줄 요약').setRequired(true))
    .addStringOption(o => o.setName('설명').setDescription('오류 상세 내용').setRequired(true)) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const title = interaction.options.getString('제목', true);
    const description = interaction.options.getString('설명', true);
    const user = interaction.user.tag;
    const now = new Date().toISOString();

    const item: ErrorItem = {
      id: uuidv4(),
      title,
      description,
      status: 'open',
      reportedBy: user,
      createdAt: now,
      resolvedAt: null,
    };

    const errors = readData<ErrorItem>('errors.json');
    errors.push(item);
    writeData('errors.json', errors);

    const embed = new EmbedBuilder()
      .setTitle('🐛 오류 등록됨')
      .setColor(0xe74c3c)
      .addFields(
        { name: 'ID', value: `\`${item.id}\`` },
        { name: '제목', value: item.title },
        { name: '설명', value: item.description },
        { name: '등록자', value: user },
        { name: '상태', value: '미해결' },
      )
      .setTimestamp(new Date(now));

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
