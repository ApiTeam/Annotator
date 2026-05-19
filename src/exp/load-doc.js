import fs from 'fs';

const text = fs.readFileSync('../../docs/Закон Нижегородской области от 11.02.2026 N 2-З.txt', "utf-8")
    .split(/\$\$\d{1,3} .*?\n/)
    .filter(t=>!!t);

const [annotation, name, txt] = text

console.log(text);
