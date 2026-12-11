import tempfile, unittest, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from tema_natalino import aplicar, CSS_MARKER
sys.path.insert(0,str(Path(__file__).parent/'mlivre-release'))
from visual_fabrica_azul import aplicar as aplicar_azul

class TestTemaNatalino(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.root=Path(self.tmp.name)
        (self.root/'src/components').mkdir(parents=True)
        (self.root/'src/App.tsx').write_text('<div id="appRoot" className={`min-h-screen flex flex-col bg-[#f8f9fa] ${activeTab === \'mlivre\' ? \'mlivre-screen\' : \'\'}`}>\n',encoding='utf-8')
        (self.root/'src/index.css').write_text('@import "tailwindcss";\n',encoding='utf-8')
        (self.root/'src/components/FactoryView.tsx').write_text("? 'border-yellow-300 bg-yellow-100/45'\n"+'text-yellow-950 border-l-4 border-yellow-400 pl-2\n'*2,encoding='utf-8')
    def tearDown(self): self.tmp.cleanup()
    def test_aplica_camadas_apenas_visuais(self):
        aplicar(self.root); a=(self.root/'src/App.tsx').read_text(); c=(self.root/'src/index.css').read_text()
        self.assertIn('christmas-theme',a); self.assertIn(CSS_MARKER,c); self.assertIn('UMA TEMPORADA DE BOAS CONQUISTAS',c); self.assertIn('repeat(3,minmax(0,1fr))',c); self.assertIn('grid-template-areas:"brand logout"',c); self.assertIn("font-family:'Mountains of Christmas'",c); self.assertIn('data:font/woff2;base64,',c)
    def test_aplica_depois_do_tema_azul(self):
        (self.root/'src/App.tsx').write_text("activeTab === 'fabrica-mlivre'\n                        ? 'bg-yellow-100 text-yellow-900 shadow-xs'\n"+'<div id=\"appRoot\" className={`min-h-screen flex flex-col bg-[#f8f9fa] ${activeTab === \'mlivre\' ? \'mlivre-screen\' : \'\'}`}>\\n',encoding='utf-8')
        (self.root/'src/components/FactoryView.tsx').write_text("? 'border-yellow-300 bg-yellow-100/45'\n"+'text-yellow-950 border-l-4 border-yellow-400 pl-2\n'*2,encoding='utf-8')
        aplicar_azul(self.root); aplicar(self.root)
        self.assertIn('christmas-theme',(self.root/'src/App.tsx').read_text())
    def test_validacao_previa_sem_gravar(self):
        (self.root/'src/App.tsx').write_text('diferente',encoding='utf-8'); before=(self.root/'src/index.css').read_bytes()
        with self.assertRaises(ValueError): aplicar(self.root)
        self.assertEqual(before,(self.root/'src/index.css').read_bytes())
    def test_nao_duplica(self):
        aplicar(self.root); before=(self.root/'src/App.tsx').read_bytes()
        with self.assertRaises(ValueError): aplicar(self.root)
        self.assertEqual(before,(self.root/'src/App.tsx').read_bytes())
if __name__=='__main__': unittest.main()
