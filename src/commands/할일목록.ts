import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { readData } from '../utils/storage';
import { TodoItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('할일목록')
    .setDescription('TODO 목록을 조회합니다')
    .addStringOption(o =>
      o.setName('상태')
        .setDescription('조회할 상태 (기본: 전체)')
        .addChoices(
          { name: '전체', value: '전체' },
          { name: '미완료', value: '미완료' },
          { name: '완료', value: '완료' },
        )
    )
    .addUserOption(o => o.setName('담당자').setDescription('특정 팀원의 TODO만 필터링')) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const filter = interaction.options.getString('상태') ?? '전체';
    const assignee = interaction.options.getUser('담당자');
    let todos = readData<TodoItem>('todos.json');

    if (filter === '미완료') todos = todos.filter(t => t.status === 'pending');
    else if (filter === '완료') todos = todos.filter(t => t.status === 'done');

    if (assignee) todos = todos.filter(t => t.assignedTo === assignee.tag);

    if (todos.length === 0) {
      await interaction.reply({ content: `조회 결과가 없습니다. (상태: ${filter}${assignee ? `, 담당자: ${assignee.tag}` : ''})`, ephemeral: true });
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle(`📝 할 일 목록 — ${filter}${assignee ? ` / ${assignee.tag}` : ''}`)
      .setColor(0x3498db)
      .setDescription(
        todos.map(t =>
          `\`${t.id}\`\n**${t.content}** | ${t.status === 'pending' ? '미완료' : '완료'} | 담당: ${t.assignedTo ?? '없음'} | ${t.createdAt.slice(0, 10)}`
        ).join('\n\n')
      );

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
