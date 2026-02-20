import {
  AudioPlayer,
  VoiceConnection,
  AudioResource,
} from "@discordjs/voice";
import { TextChannel } from "discord.js";

export interface Track {
  url: string;
  title: string;
  duration: string;
  thumbnail: string;
  requestedBy: string;
  isLive: boolean;
}

export interface GuildQueue {
  tracks: Track[];
  currentTrack: Track | null;
  audioPlayer: AudioPlayer;
  connection: VoiceConnection;
  textChannel: TextChannel;
  volume: number;
  currentResource: AudioResource | null;
  isPlaying: boolean;
  loop: boolean;
}
