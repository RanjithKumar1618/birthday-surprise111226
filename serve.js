const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const port = 4173;
const root = __dirname;
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/8.mp3", ["8.mp3", "audio/mpeg"]],
  ["/9.mp3", ["9.mp3", "audio/mpeg"]],
  ["/1.mp3", ["1.mp3", "audio/mpeg"]],
  ["/2.mp3", ["2.mp3", "audio/mpeg"]],
  ["/om.mp3", ["om.mp3", "audio/mpeg"]],
  ["/QR.mp3", ["QR.mp3", "audio/mpeg"]],
  ["/6.mp3", ["6.mp3", "audio/mpeg"]],
  ["/birthday-qr.svg", ["birthday-qr.svg", "image/svg+xml"]],
  ["/taj-mahal-letter.html", ["taj-mahal-letter.html", "text/html; charset=utf-8"]],
  ["/tajmahal.jpg", ["tajmahal.jpg", "image/jpeg"]],
  ["/1.mp4", ["1.mp4", "video/mp4"]],
  ["/2.mp4", ["2.mp4", "video/mp4"]],
  ["/2.jpeg", ["2.jpeg", "image/jpeg"]],
  ["/Va.jpeg", ["Va.jpeg", "image/jpeg"]],
  ["/Tit.jpeg", ["Tit.jpeg", "image/jpeg"]],
  ["/Nak.jpeg", ["Nak.jpeg", "image/jpeg"]],
  ["/Yo.jpeg", ["Yo.jpeg", "image/jpeg"]],
  ["/Ga.jpeg", ["Ga.jpeg", "image/avif"]],
  ["/PA1.jpeg", ["PA1.jpeg", "image/jpeg"]],
  ["/UA1.jpeg", ["UA1.jpeg", "image/jpeg"]],
  ["/UA2.jpeg", ["UA2.jpeg", "image/jpeg"]],
  ["/UA3.jpeg", ["UA3.jpeg", "image/jpeg"]],
  ["/UA4.jpeg", ["UA4.jpeg", "image/jpeg"]],
  ["/su.jpeg", ["su.jpeg", "image/jpeg"]],
  ["/ch.jpeg", ["ch.jpeg", "image/jpeg"]],
  ["/mn.jpeg", ["mn.jpeg", "image/jpeg"]],
  ["/bu.jpeg", ["bu.jpeg", "image/jpeg"]],
  ["/gu.jpeg", ["gu.jpeg", "image/jpeg"]],
  ["/sh.jpeg", ["sh.jpeg", "image/jpeg"]],
  ["/sha.jpeg", ["sha.jpeg", "image/jpeg"]],
  ["/rh.jpeg", ["rh.jpeg", "image/jpeg"]],
  ["/ke.jpeg", ["ke.jpeg", "image/jpeg"]],
  ["/3.mp4", ["3.mp4", "video/mp4"]],
  ["/4.mp4", ["4.mp4", "video/mp4"]],
  ["/5.mp4", ["5.mp4", "video/mp4"]],
  ["/6.mp4", ["6.mp4", "video/mp4"]],
  ["/M1.jpeg", ["M1.jpeg", "image/jpeg"]],
  ["/M2.jpeg", ["M2.jpeg", "image/jpeg"]],
  ["/M3.jpeg", ["M3.jpeg", "image/jpeg"]],
  ["/M4.jpeg", ["M4.jpeg", "image/jpeg"]],
  ["/mahadev.jpeg", ["mahadev.jpeg", "image/jpeg"]]
]);

const server = http.createServer((request, response) => {
  const requested = new URL(request.url, `http://${request.headers.host}`).pathname;
  const entry = files.get(requested);
  if (!entry) {
    response.writeHead(404).end("Not found");
    return;
  }

  const [relativePath, contentType] = entry;
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) {
    response.writeHead(404).end("Required asset not found");
    return;
  }
  const size = fs.statSync(filePath).size;
  response.setHeader("Content-Type", contentType);
  response.setHeader("Accept-Ranges", "bytes");

  const range = request.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      response.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
      return;
    }
    const start = Number(match[1] || 0);
    const end = Math.min(Number(match[2] || size - 1), size - 1);
    if (!Number.isInteger(start) || start < 0 || start >= size || end < start) {
      response.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
      return;
    }
    response.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": end - start + 1
    });
    fs.createReadStream(filePath, { start, end }).pipe(response);
    return;
  }

  response.writeHead(200, { "Content-Length": size });
  fs.createReadStream(filePath).pipe(response);
});

server.listen(port, "127.0.0.1", () => {
  const url = `http://127.0.0.1:${port}/`;
  console.log(`Film ready at ${url}`);
  if (process.platform === "win32") {
    require("node:child_process").execFile("cmd.exe", ["/c", "start", "", url]);
  }
});
