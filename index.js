
const {
  Client,
  GatewayIntentBits
} = require('discord.js');

const {
  joinVoiceChannel,
  getVoiceConnection,
  entersState,
  VoiceConnectionStatus
} = require('@discordjs/voice');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.once('ready', () => {
  console.log(`Bot Online: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  if (message.content === '!join') {
    const channel = message.member.voice.channel;

    if (!channel) {
      return message.reply('ادخل الروم الصوتي أولاً!');
    }

    const oldConnection = getVoiceConnection(message.guild.id);

    if (
      oldConnection &&
      oldConnection.joinConfig.channelId === channel.id
    ) {
      return message.reply('أنا موجود بالروم بالفعل ❤️');
    }

    if (oldConnection) {
      oldConnection.destroy();
    }

    const connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: message.guild.id,
      adapterCreator: message.guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: true
    });

    try {
      await entersState(
        connection,
        VoiceConnectionStatus.Ready,
        30000
      );

      message.reply('دخلت الروم الصوتي وببقى فيه ❤️');
      console.log('Voice connected!');

    } catch (error) {
      connection.destroy();
      message.reply('ما قدرت أدخل الروم، تأكد من صلاحياتي.');
      console.error(error);
    }
  }

  if (message.content === '!leave') {
    const connection = getVoiceConnection(message.guild.id);

    if (!connection) {
      return message.reply('أنا مو داخل أي روم.');
    }

    connection.destroy();
    message.reply('طلعت من الروم.');
  }
});

client.login(process.env.DISCORD_TOKEN);
