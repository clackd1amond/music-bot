import { EmbedBuilder, ColorResolvable } from "discord.js";
import { Track } from "./types";

const COLOR_PRIMARY: ColorResolvable = 0x5865f2;
const COLOR_SUCCESS: ColorResolvable = 0x57f287;
const COLOR_WARNING: ColorResolvable = 0xfee75c;
const COLOR_ERROR: ColorResolvable = 0xed4245;
const COLOR_INFO: ColorResolvable = 0x5865f2;

export function nowPlayingEmbed(track: Track, volume: number): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_PRIMARY)
    .setTitle("🎵 Зараз грає")
    .setDescription(`**[${track.title}](${track.url})**`)
    .setThumbnail(track.thumbnail)
    .addFields(
      {
        name: "⏱️ Тривалість",
        value: track.isLive ? "🔴 Стрім" : track.duration,
        inline: true,
      },
      { name: "🔊 Гучність", value: `${volume}%`, inline: true },
      { name: "👤 Додав", value: track.requestedBy, inline: true }
    )
    .setFooter({ text: "Discord Music Bot" })
    .setTimestamp();
}

export function addedToQueueEmbed(track: Track, position: number): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_SUCCESS)
    .setTitle("✅ Додано до черги")
    .setDescription(`**[${track.title}](${track.url})**`)
    .setThumbnail(track.thumbnail)
    .addFields(
      {
        name: "⏱️ Тривалість",
        value: track.isLive ? "🔴 Стрім" : track.duration,
        inline: true,
      },
      { name: "📋 Позиція в черзі", value: `#${position}`, inline: true },
      { name: "👤 Додав", value: track.requestedBy, inline: true }
    )
    .setTimestamp();
}

export function playlistAddedEmbed(
  playlistTitle: string,
  count: number,
  requestedBy: string
): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_SUCCESS)
    .setTitle("📋 Плейлист додано до черги")
    .setDescription(`**${playlistTitle}**`)
    .addFields(
      { name: "🎵 Треків додано", value: `${count}`, inline: true },
      { name: "👤 Додав", value: requestedBy, inline: true }
    )
    .setTimestamp();
}

export function pausedEmbed(track: Track): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_WARNING)
    .setTitle("⏸️ Пауза")
    .setDescription(`**[${track.title}](${track.url})**`)
    .setTimestamp();
}

export function resumedEmbed(track: Track): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_SUCCESS)
    .setTitle("▶️ Відновлено")
    .setDescription(`**[${track.title}](${track.url})**`)
    .setTimestamp();
}

export function stoppedEmbed(): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_ERROR)
    .setTitle("⏹️ Зупинено")
    .setDescription("Відтворення зупинено та черга очищена.")
    .setTimestamp();
}

export function skippedEmbed(track: Track): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_INFO)
    .setTitle("⏭️ Пропущено")
    .setDescription(`**[${track.title}](${track.url})**`)
    .setTimestamp();
}

export function queueEmbed(
  tracks: Track[],
  currentTrack: Track | null,
  volume: number,
  page: number,
  totalPages: number
): EmbedBuilder {
  const tracksPerPage = 10;
  const start = (page - 1) * tracksPerPage;
  const end = start + tracksPerPage;
  const pageItems = tracks.slice(start, end);

  let description = "";

  if (currentTrack) {
    description += `**🎵 Зараз грає:**\n[${currentTrack.title}](${currentTrack.url}) ${currentTrack.isLive ? "🔴" : `\`${currentTrack.duration}\``}\n\n`;
  }

  if (pageItems.length > 0) {
    description += "**📋 Черга:**\n";
    pageItems.forEach((track, i) => {
      const num = start + i + 1;
      description += `\`${num}.\` [${track.title}](${track.url}) ${track.isLive ? "🔴" : `\`${track.duration}\``} — ${track.requestedBy}\n`;
    });
  } else if (!currentTrack) {
    description = "Черга порожня.";
  }

  return new EmbedBuilder()
    .setColor(COLOR_PRIMARY)
    .setTitle("📋 Черга відтворення")
    .setDescription(description || "Черга порожня.")
    .addFields({ name: "🔊 Гучність", value: `${volume}%`, inline: true })
    .setFooter({
      text: `Сторінка ${page}/${totalPages} • Всього треків: ${tracks.length}`,
    })
    .setTimestamp();
}

export function queueClearedEmbed(): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_WARNING)
    .setTitle("🗑️ Черга очищена")
    .setDescription("Всі треки видалено з черги.")
    .setTimestamp();
}

export function volumeChangedEmbed(volume: number): EmbedBuilder {
  const bar = buildVolumeBar(volume);
  return new EmbedBuilder()
    .setColor(COLOR_INFO)
    .setTitle("🔊 Гучність змінено")
    .setDescription(`${bar}\n**${volume}%**`)
    .setTimestamp();
}

export function errorEmbed(message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_ERROR)
    .setTitle("❌ Помилка")
    .setDescription(message)
    .setTimestamp();
}

export function infoEmbed(title: string, message: string): EmbedBuilder {
  return new EmbedBuilder()
    .setColor(COLOR_INFO)
    .setTitle(title)
    .setDescription(message)
    .setTimestamp();
}

function buildVolumeBar(volume: number): string {
  const filled = Math.round(volume / 10);
  const empty = 10 - filled;
  return "🟦".repeat(filled) + "⬛".repeat(empty);
}
