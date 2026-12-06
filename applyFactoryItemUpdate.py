"""Apply the factory-item helper only to the temporary CI overlay App copy."""
from pathlib import Path
import sys

app_path = Path(sys.argv[1])
source = app_path.read_text(encoding="utf-8")
replacements = (
    (
        "import { buildFactoryItemProgress } from './orderProgress'; import { countMLivreFactoryPending, deriveMLivreReadyUnseenGroups } from './mlivreFactoryAlerts'; import { buildFactoryItemWeightMap } from './factoryItemWeightMap';",
        "import { countMLivreFactoryPending, deriveMLivreReadyUnseenGroups } from './mlivreFactoryAlerts';",
    ),
    (
        "export default function App() {",
        "import { buildFactoryItemUpdate } from './factoryItemUpdate';\n\nexport default function App() {",
    ),
    (
        "      const nextProgress = buildFactoryItemProgress(pedido, itemIdx);\n      if (!nextProgress) return;\n      const { estribosProntos, retirarDePronto } = nextProgress;\n      try {\n        const pesoKgPorItem = buildFactoryItemWeightMap(pedido.pesoKgPorItem, pedido.mLivre, itemIdx, pesoKg);\n        await updateItemProgress(pedidoId, estribosProntos, retirarDePronto, pesoKgPorItem);",
        "      const update = buildFactoryItemUpdate(pedido, itemIdx, pesoKg);\n      if (!update) return;\n      try {\n        await updateItemProgress(pedidoId, update.estribosProntos, update.retirarDePronto, update.pesoKgPorItem);",
    ),
)

for old, new in replacements:
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"Expected exactly one occurrence for overlay patch, found {count}: {old[:90]!r}")
    source = source.replace(old, new, 1)

app_path.write_text(source, encoding="utf-8")
