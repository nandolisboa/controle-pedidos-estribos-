"""Testes isolados do ajuste visual; não acessam Firebase nem publicam."""
import tempfile
import unittest
from pathlib import Path
from visual_fabrica_azul import ALTERACOES, aplicar


class TestVisualFabricaAzul(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.base = Path(self.tmp.name)
        for nome, alteracoes in ALTERACOES.items():
            arquivo = self.base / nome
            arquivo.parent.mkdir(parents=True, exist_ok=True)
            arquivo.write_text('\n'.join((antigo + '\n') * quantidade for antigo, _, quantidade in alteracoes), encoding='utf-8')

    def tearDown(self):
        self.tmp.cleanup()

    def test_aplica_todas_as_alteracoes(self):
        aplicar(self.base)
        for nome, alteracoes in ALTERACOES.items():
            texto = (self.base / nome).read_text(encoding='utf-8')
            for antigo, novo, quantidade in alteracoes:
                self.assertNotIn(antigo, texto)
                self.assertEqual(texto.count(novo), quantidade)

    def test_falha_sem_gravar_se_fonte_for_diferente(self):
        app = self.base / 'src/App.tsx'
        antes = app.read_bytes()
        fabrica = self.base / 'src/components/FactoryView.tsx'
        fabrica.write_text('fonte diferente', encoding='utf-8')
        with self.assertRaises(ValueError):
            aplicar(self.base)
        self.assertEqual(app.read_bytes(), antes)
        self.assertEqual(fabrica.read_text(encoding='utf-8'), 'fonte diferente')

    def test_nao_aplica_duas_vezes(self):
        aplicar(self.base)
        antes = {nome: (self.base / nome).read_bytes() for nome in ALTERACOES}
        with self.assertRaises(ValueError):
            aplicar(self.base)
        self.assertEqual(antes, {nome: (self.base / nome).read_bytes() for nome in ALTERACOES})


if __name__ == '__main__':
    unittest.main()
