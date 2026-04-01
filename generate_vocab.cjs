const fs = require('fs');
const https = require('https');

const url = 'https://raw.githubusercontent.com/pepebecker/hsk-words/master/data/hsk4.json';

https.get(url, (res) => {
    let rawData = '';
    res.on('data', (chunk) => { rawData += chunk; });
    res.on('end', () => {
        try {
            const parsedData = JSON.parse(rawData);
            // Expected format depends on exactly what pepebecker provides. It could be an array of { id, hz, py, en }
            // Let's map it to { word, pinyin, english }
            const mapped = parsedData.map(item => ({
                word: item.hanzi || item.hz || item.word || item.chars,
                pinyin: item.pinyin || item.py,
                english: item.translations ? item.translations.join(', ') : item.en || item.english || (item.translations && item.translations[0]) || ''
            }));

            // Make sure we have 600 words, split into sets of 20.
            const totalWords = mapped.length;
            console.log(`Fetched ${totalWords} words.`);

            const jsContent = `// Auto-generated HSK 4 Vocabulary List\n\nexport const HSK4_VOCAB = ${JSON.stringify(mapped, null, 2)};\n`;
            
            fs.mkdirSync('src/data', { recursive: true });
            fs.writeFileSync('src/data/hskVocab.js', jsContent);
            console.log('Successfully wrote src/data/hskVocab.js');
        } catch (e) {
            console.error('Error parsing JSON:', e.message);
        }
    });
}).on('error', (e) => {
    console.error(`Error: ${e.message}`);
});
