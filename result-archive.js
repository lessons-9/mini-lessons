function header(size, signature) {
  const view = new DataView(new ArrayBuffer(size));
  view.setUint32(0, signature, true);
  return view;
}

const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit += 1) {
    value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0);
  }
  return value;
});

async function checksum(file) {
  let crc = 0xffffffff;
  for (const byte of new Uint8Array(await file.arrayBuffer())) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Use the ZIP store method so the browser can bundle already compressed audio.
export async function resultArchive(files, name) {
  const encoder = new TextEncoder();
  const entries = [];
  const directory = [];
  let offset = 0;
  let directorySize = 0;

  for (const file of files) {
    const filename = encoder.encode(file.name);
    const crc = await checksum(file);
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 filenames.
    local.setUint16(12, 0x0021, true); // DOS date, 1 January 1980.
    local.setUint32(14, crc, true);
    local.setUint32(18, file.size, true);
    local.setUint32(22, file.size, true);
    local.setUint16(26, filename.length, true);

    const central = header(46, 0x02014b50);
    central.setUint16(4, 20, true);
    central.setUint16(6, 20, true);
    central.setUint16(8, 0x0800, true);
    central.setUint16(14, 0x0021, true);
    central.setUint32(16, crc, true);
    central.setUint32(20, file.size, true);
    central.setUint32(24, file.size, true);
    central.setUint16(28, filename.length, true);
    central.setUint32(42, offset, true);

    entries.push(local.buffer, filename, file);
    directory.push(central.buffer, filename);
    offset += local.byteLength + filename.length + file.size;
    directorySize += central.byteLength + filename.length;
  }

  const end = header(22, 0x06054b50);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, directorySize, true);
  end.setUint32(16, offset, true);
  return new File([...entries, ...directory, end.buffer], name, { type: "application/zip" });
}
