import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true});
const page=await browser.newPage();
try {
 await page.goto('http://127.0.0.1:3000/pdf-fixture.html');
 await page.getByRole('button',{name:'Sem pedidos'}).click();
 assert.equal(await page.getByRole('button',{name:'PDF pedidos prontos'}).isDisabled(),true);
 await page.getByRole('button',{name:'Carregar fictícios'}).click();
 assert.equal(await page.getByRole('button',{name:'PDF pedidos prontos'}).isEnabled(),true);
 await page.getByRole('button',{name:'PDF pedidos prontos'}).click();
 const dialog=page.getByRole('dialog',{name:'Prévia do PDF: Pedidos Prontos · M.Livre'});
 await dialog.waitFor();
 const text=(await dialog.innerText()).replace(/\s+/g, ' '); console.log('Conteúdo da prévia:', text);
 for (const word of ['FICTICIO PRONTO DIA 8','FICTICIO PRONTO DIA 9','12,50 kg','10 x 20','Prontos em 08/12/2026','Prontos em 09/12/2026']) assert.ok(text.includes(word),word);
 for (const word of ['FICTICIO EM PRODUCAO','FICTICIO ENTREGUE','FICTICIO NAO MLIVRE']) assert.ok(!text.includes(word),word);
 assert.ok(text.indexOf('FICTICIO PRONTO DIA 9') < text.indexOf('FICTICIO PRONTO DIA 8'));
 await dialog.getByRole('button',{name:'Imprimir / Salvar PDF'}).click();
 const printText=await page.locator('#printArea').innerText({timeout:5000});
 assert.ok(printText.includes('FICTICIO PRONTO DIA 8') && printText.includes('FICTICIO PRONTO DIA 9'));
 assert.ok(!printText.includes('FICTICIO EM PRODUCAO'));
 await page.emulateMedia({media:'print'});
 const pdf=await page.pdf({format:'A4', printBackground:true});
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 assert.ok(pdf.length>1000);
 fs.writeFileSync('pdf-mlivre-ficticio.pdf',pdf);
 console.log('OK: vazio, filtro, ordem por dia, prévia, pesos, impressão e geração PDF com dados fictícios');
} finally {await browser.close()}
