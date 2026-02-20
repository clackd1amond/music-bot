import { AudioPlayerStatus } from "@discordjs/voice";
import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, resumedEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("resume").setDescription("Продовжити відтворення після паузи");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	const guildId = interaction.guildId!;
	const queue = musicQueue.get(guildId);

	if (!queue || !queue.currentTrack) {
		await interaction.reply({
			embeds: [errorEmbed("Зараз нічого не грає.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	if (queue.audioPlayer.state.status !== AudioPlayerStatus.Paused) {
		await interaction.reply({
			embeds: [errorEmbed("Відтворення не на паузі.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	queue.audioPlayer.unpause();
	await interaction.reply({ embeds: [resumedEmbed(queue.currentTrack)] });
}
