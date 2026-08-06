const generateIcon = require('icon-gen');
const path = require('path');

const options = {
  ico: {
    name: 'icon',
    sizes: [16, 24, 32, 48, 64, 128, 256],
  },
  icns: {
    name: 'icon',
    sizes: [16, 32, 64, 128, 256, 512, 1024],
  },
};

const input = path.join(__dirname, '../assets/codex_surf.png');
const output = path.join(__dirname, '../assets');

generateIcon(input, output, options)
  .then((results) => {
    console.log('✓ App icons created: icon.ico and icon.icns');
    console.log(results);
  })
  .catch((err) => {
    console.error('Error creating .ico:', err);
    process.exit(1);
  });
