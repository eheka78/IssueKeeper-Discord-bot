import { SlashCommandBuilder, EmbedBuilder, ChatInputCommandInteraction } from 'discord.js';
import { v4 as uuidv4 } from 'uuid';
import { readData, writeData } from '../utils/storage';
import { TodoItem, Command } from '../types';

export const command: Command = {
  data: new SlashCommandBuilder()
    .setName('할일추가')
    .setDescription('TODO 항목을 새로 등록합니다')
    .addStringOption(o => o.setName('내용').setDescription('할 일 내용').setRequired(true))
    .addUserOption(o => o.setName('담당자').setDescription('담당 팀원 멘션 (선택)')) as SlashCommandBuilder,

  async execute(interaction: ChatInputCommandInteraction) {
    const content = interaction.options.getString('내용', true);
    const assignee = interaction.options.getUser('담당자');
    const user = interaction.user.tag;
    const now = new Date().toISOString();

    const item: TodoItem = {
      id: uuidv4(),
      content,
      assignedTo: assignee ? assignee.tag : null,
      status: 'pending',
      createdBy: user,
      createdAt: now,
      completedAt: null,
    };

    const todos = readData<TodoItem>('todos.json');
    todos.push(item);
    writeData('todos.json', todos);

    const embed = new EmbedBuilder()
      .setTitle('📝 할 일 추가됨')
      .setColor(0x9b59b6)
      .addFields(
        { name: 'ID', value: `\`${item.id}\`` },
        { name: '내용', value: item.content },
        { name: '담당자', value: item.assignedTo ?? '없음' },
        { name: '등록자', value: user },
        { name: '상태', value: '미완료' },
      )
      .setTimestamp(new Date(now));

    await interaction.reply({ embeds: [embed.toJSON()] });
  },
};
