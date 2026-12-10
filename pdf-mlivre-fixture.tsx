import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import type {Pedido} from './src/types';
import {FactoryView} from './src/components/FactoryView';
import {PdfPreviewModal, PrintSheet} from './src/components/PrintSheet';
import './src/index.css';
const item = {tipo: 'estribo' as const, medida:'10 x 20', material:'4.2', qtd:100, embalagem:'caixa' as const, caixaNumero:1};
const make = (id:string, extra:Partial<Pedido>):Pedido => ({ id, cliente:id, itens:[item], estribosProntos:[true], criadoEm:Date.parse('2026-12-01T12:00:00-03:00'), dataEntrada:'2026-12-01', pretensaoEntrega:'', urgente:false, mLivre:true, entregaMLivre:'', mLivreVisto:true, pronto:true, entregue:false, obs:'', pesoKgPorItem:{'0':12.5}, ...extra });
const all = [make('FICTICIO PRONTO DIA 8', {prontoEm:Date.parse('2026-12-08T12:00:00-03:00')}), make('FICTICIO PRONTO DIA 9', {prontoEm:Date.parse('2026-12-09T12:00:00-03:00')}), make('FICTICIO EM PRODUCAO', {pronto:false, estribosProntos:[false]}), make('FICTICIO ENTREGUE', {entregue:true}), make('FICTICIO NAO MLIVRE', {mLivre:false})];
function Fixture() {
 const [orders,setOrders]=useState<Pedido[]|null>(null); const [preview,setPreview]=useState<Pedido[]>([]); const [printData,setPrintData]=useState<Pedido[]>([]);
 return <><button onClick={()=>setOrders(all)}>Carregar fictícios</button><button onClick={()=>setOrders([])}>Sem pedidos</button>{orders!==null && <FactoryView pedidos={orders} mLivreMode onAtualizar={()=>{}} atualizando={false} onImprimir={()=>{}} onImprimirProntos={setPreview} onToggleItem={()=>{}} onConfirmOrderReady={()=>{}} />}<PdfPreviewModal open={!!preview.length} pedidos={preview} titulo="Pedidos Prontos · M.Livre" emittedAt={Date.parse('2026-12-10T12:00:00-03:00')} onClose={()=>setPreview([])} onPrint={()=>setPrintData(preview)} /><PrintSheet pedidos={printData} titulo="Pedidos Prontos · M.Livre" emittedAt={Date.parse('2026-12-10T12:00:00-03:00')}/></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);
