const express = require('express');
const http = require('http');
const path = require('path');
const { WebSocketServer } = require('ws');
const { spawn } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'moneytalk-live-studio' });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  let ffmpeg = null;
  let started = false;

  const sendStatus = (status, message) => {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ status, message }));
    }
  };

  const stopFfmpeg = () => {
    if (ffmpeg) {
      try {
        if (ffmpeg.stdin && !ffmpeg.stdin.destroyed) {
          ffmpeg.stdin.end();
        }
        ffmpeg.kill('SIGINT');
      } catch (_) {}
      ffmpeg = null;
    }
    started = false;
  };

  ws.on('message', (data, isBinary) => {
    if (!isBinary) {
      try {
        const msg = JSON.parse(data.toString());
        if (msg.type === 'start') {
          const streamKey = String(msg.streamKey || '').trim();
          const rtmpBase = String(msg.rtmpUrl || 'rtmp://a.rtmp.youtube.com/live2').replace(/\/+$/, '');

          if (!streamKey) {
            sendStatus('error', '유튜브 스트림 키가 비어 있습니다.');
            return;
          }

          stopFfmpeg();

          const targetUrl = `${rtmpBase}/${streamKey}`;
          const args = [
            '-fflags', '+genpts',
            '-i', 'pipe:0',
            '-c:v', 'libx264',
            '-preset', 'veryfast',
            '-tune', 'zerolatency',
            '-b:v', '2800k',
            '-maxrate', '3200k',
            '-bufsize', '6000k',
            '-pix_fmt', 'yuv420p',
            '-r', '30',
            '-g', '60',
            '-c:a', 'aac',
            '-b:a', '128k',
            '-ar', '44100',
            '-f', 'flv',
            targetUrl
          ];

          ffmpeg = spawn('ffmpeg', args);
          started = true;
          sendStatus('live', '유튜브 RTMP 서버에 연결되어 송출을 시작합니다.');

          ffmpeg.stdin.on('error', (err) => {
            if (err.code !== 'EPIPE') {
              console.error('[FFmpeg stdin error]', err.message);
            }
          });

          ffmpeg.stderr.on('data', (chunk) => {
            const line = chunk.toString();
            if (line.includes('Error') || line.includes('failed') || line.includes('Invalid')) {
              console.error('[FFmpeg]', line.trim());
            }
          });

          ffmpeg.on('close', (code) => {
            started = false;
            ffmpeg = null;
            sendStatus('stopped', `방송 송출이 종료되었습니다. (code: ${code})`);
          });

          ffmpeg.on('error', (err) => {
            started = false;
            ffmpeg = null;
            sendStatus('error', `FFmpeg 실행 오류: ${err.message}`);
          });
        } else if (msg.type === 'stop') {
          stopFfmpeg();
          sendStatus('stopped', '방송을 정상 종료했습니다.');
        }
      } catch (e) {
        sendStatus('error', '잘못된 제어 메시지 형식입니다.');
      }
      return;
    }

    // Binary video/audio chunk from browser MediaRecorder
    if (started && ffmpeg && ffmpeg.stdin && ffmpeg.stdin.writable) {
      ffmpeg.stdin.write(data);
    }
  });

  ws.on('close', () => {
    stopFfmpeg();
  });

  ws.on('error', () => {
    stopFfmpeg();
  });
});

server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` 김창익의 머니토크 LIVE 스튜디오 실행 완료`);
  console.log(` 접속 주소: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
