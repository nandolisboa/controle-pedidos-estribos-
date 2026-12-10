import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { dataEntradaDoPedido } from './src/utils';
import type { Pedido } from './src/types';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FactoryView } from './src/components/FactoryView';

const make = (id:string, dataEntrada:string, criadoEm:number, urgente = false):Pedido => ({id,cliente:`Cliente ${id}`,itens:[{tipo:'estribo',medida:'10x20',material:'4.2',qtd:10}],estribosProntos:[true],criadoEm,dataEntrada,pretensaoEntrega:'',urgente,mLivre:false,entregaMLivre:'',mLivreVisto:false,pronto:true,prontoEm:criadoEm + 86400000,entregue:false,obs:''});
const pedidos = [make('novo','2026-12-09',3,true),make('antigo','2026-12-03',1),make('meio','2026-12-06',2)];
describe('Lista única de pedidos prontos na Fábrica', () => {
 it('ordena por chegada, mais antigo primeiro, sem prioridade especial', () => {
  const ordenados = [...pedidos].sort((a,b) => dataEntradaDoPedido(a).localeCompare(dataEntradaDoPedido(b)) || (a.criadoEm || 0) - (b.criadoEm || 0));
  expect(ordenados.map(p=>p.id)).toEqual(['antigo','meio','novo']);
  expect(pedidos.map(p=>p.id)).toEqual(['novo','antigo','meio']);
 });
 it('preserva visual de data de entrada e lista individual apenas na Fábrica', () => {
  const source = readFileSync('./src/components/FactoryView.tsx','utf8');
  expect(source).toContain('Entrada: {formatarDataISO(dataEntradaDoPedido(p))}');
  expect(source).toContain('prontos.length ? mLivreMode ?');
  expect(source).toContain('prontosPorChegada.map((p)');
  expect(source).toContain('prontosPorDia.map(([dia, pedidosDoDia], index)');
 });
 it('renderiza a aba Fábrica sem acessar Firebase', () => {
  const markup=renderToStaticMarkup(React.createElement(FactoryView,{pedidos,mLivreMode:false,onAtualizar:()=>{},atualizando:false,onImprimir:()=>{},onToggleItem:()=>{},onConfirmOrderReady:()=>{}}));
  expect(markup).toContain('Prontos');
  expect(markup).toContain('3</span>');
 });
});
