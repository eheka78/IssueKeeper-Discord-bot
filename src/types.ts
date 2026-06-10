import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';

export interface ErrorItem {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'resolved';
  reportedBy: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface TodoItem {
  id: string;
  content: string;
  assignedTo: string | null;
  status: 'pending' | 'done';
  createdBy: string;
  createdAt: string;
  completedAt: string | null;
}

export interface Command {
  data: SlashCommandBuilder;
  execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}
