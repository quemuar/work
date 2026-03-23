'use strict';

const readline = require('readline');
const fs = require('fs');
const SearchService = require('./src/SearchService');
const CsvParser = require('./src/CsvParser');

function main() {
  const args = process.argv.slice(2);

  if (args.length !== 2) {
    console.error('Использование: node index.js <путь_к_файлу> <номер_колонки>');
    console.error('  номер_колонки — нумерация с 1');
    console.error('  Тип колонки (string/numeric) определяется автоматически по CSV-данным.');
    process.exit(1);
  }

  const filePath = args[0];
  const columnNumber = parseInt(args[1], 10);

  if (isNaN(columnNumber) || columnNumber < 1) {
    console.error('Ошибка: номер колонки должен быть положительным числом.');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`Ошибка: файл не найден — ${filePath}`);
    process.exit(1);
  }

  const columnType = detectColumnType(filePath, columnNumber - 1);
  process.stderr.write(`Тип колонки ${columnNumber}: ${columnType}\n`);

  let service;
  try {
    service = new SearchService(filePath, columnNumber - 1, columnType);
  } catch (err) {
    console.error(`Ошибка при инициализации: ${err.message}`);
    process.exit(1);
  }

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  console.log("Программа запущена. Введите '!quit' для выхода.");

  const ask = () => process.stdout.write('Введите текст для поиска: ');

  ask();

  rl.on('line', (input) => {
    input = input.trim();

    if (input === '!quit') {
      console.log('Выход.');
      rl.close();
      return;
    }

    if (input === '') {
      ask();
      return;
    }

    try {
      const { results, elapsedMs } = service.search(input);
      for (const { key, line } of results) {
        console.log(`${key}[${line}]`);
      }
      console.log(`Найдено строк: ${results.length}, время поиска: ${elapsedMs.toFixed(2)} мс\n`);
    } catch (err) {
      console.error(`Ошибка при поиске: ${err.message}`);
    }

    ask();
  });

  rl.on('close', () => {
    service.close();
  });
}

/**
 * @param {string} filePath
 * @param {number} columnIndex  0-based
 * @returns {'string'|'numeric'}
 */
function detectColumnType(filePath, columnIndex) {
  const buf = Buffer.allocUnsafe(4096);
  const fd = fs.openSync(filePath, 'r');
  const bytesRead = fs.readSync(fd, buf, 0, 4096, 0);
  fs.closeSync(fd);

  const text = buf.slice(0, bytesRead).toString('utf8');
  const lines = text.split('\n').slice(0, 5);

  const parser = new CsvParser();
  
  for (const line of lines) {
    if (line.trim() === '') continue;
    try {
      const columns = parser.parseLine(line);
      if (columnIndex < columns.length) {
        const value = columns[columnIndex];
        if (value.startsWith('"') || isNaN(parseFloat(value))) {
          return 'string';
        }
      }
    } catch (_) {}
  }
  
  return 'numeric';
}

main();
