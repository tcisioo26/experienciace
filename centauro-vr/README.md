# Centauro VR - Future Running Showroom

Experiência imersiva de realidade virtual (VR) para exposição de tênis de corrida, inspirada na identidade visual da Centauro.

## 🚀 Funcionalidades

- **Showroom 3D Completo**: 5 áreas temáticas (Entrada, Galeria, Tecnologias, Comparação, Destaques)
- **Experiência VR**: Compatível com Meta Quest 3S via WebXR
- **Modo Desktop**: Controles WASD + Mouse para navegação
- **Catálogo de Produtos**: 20+ tênis de 5 marcas (Nike, ASICS, Adidas, Mizuno, Olympikus)
## 🛠️ Tecnologias

- HTML5, CSS3, JavaScript ES Modules
- Three.js (r165) para renderização 3D
- WebXR API para Realidade Virtual
- GitHub Pages para hospedagem
- LocalStorage para preferências

## 📁 Estrutura do Projeto

```
centauro-vr/
├── index.html           # Página principal
├── README.md            # Este arquivo
├── css/
│   ├── style.css        # Estilos principais
│   └── vr-interface.css # Estilos específicos VR
├── js/
│   ├── main.js          # Ponto de entrada
│   ├── scene.js         # Gerenciador de cena Three.js
│   ├── showroom.js      # Construção do showroom
│   ├── navigation.js    # Controles de navegação
│   ├── interaction.js   # Raycasting e seleção
│   ├── vr-controller.js # Controles WebXR
│   ├── products.js      # Gerenciador de catálogo
│   ├── hologram.js      # Efeitos holográficos
│   └── performance.js   # Monitor de performance
├── data/
│   └── products.json    # Catálogo de produtos
└── assets/
    ├── images/          # Imagens de produtos
    ├── textures/        # Texturas 3D
    ├── models/          # Modelos GLTF/GLB
    ├── icons/           # Ícones de interface
    └── audio/           # Áudios (opcional)
```

## 🚀 Como Executar

### Desenvolvimento Local

```bash
# Opção 1: Python
python -m http.server 8000

# Opção 2: Node.js
npx serve .

# Opção 3: PHP
php -S localhost:8000
```

## 🎮 Controles

### Desktop
| Tecla | Ação |
|-------|------|
| `W` `A` `S` `D` | Movimentação |
| `Mouse` | Olhar ao redor |
| `Clique` | Interagir/Selecionar |
| `Shift` | Correr |
| `ESC` | Fechar painéis / Sair VR |
| `1-5` | Navegar entre áreas |
| `H` | Ajuda |
| `S` | Configurações |

### Meta Quest 3S (VR)
| Controle | Ação |
|----------|------|
| Thumbstick Esquerdo | Teletransporte |
| Thumbstick Direito | Rotação/Virar |
| Gatilho (Trigger) | Selecionar |
| Aperto (Grip) | Pegar/Segurar |
| Botão A/X | Menu |
| Botão B/Y | Voltar |
| Mão Aberta | Rastreamento de mãos |

## ⚙️ Configurações

Acesse o menu de configurações (ícone de engrenagem) para ajustar:

- **Gráficos**: Qualidade (Baixa/Média/Alta/Auto), Partículas, Pós-processamento, Sombras
- **VR/Conforto**: Modo de movimento (Teletransporte/Suave), Rastreamento de mãos, Vignette, Reduzir movimento
- **Interface**: Idioma, HUD, Minimapa, Escala da UI
- **Performance**: Monitor de FPS, Draw calls, Triângulos

## 📦 Catálogo de Produtos

O arquivo `data/products.json` contém:

- **Marcas**: Nike, ASICS, Adidas, Mizuno, Olympikus
- **Categorias**: Daily Trainer, Tempo/Intervals, Race/Competition, Max Cushion, Stability, Trail
- **Tecnologias**: Amortecimento, Retorno de Energia, Placa de Carbono, Espumas Premium, Estabilidade, Leveza, Respirabilidade, Aderência
- **Produtos**: 20 modelos com especificações completas

### Adicionar Novos Produtos

Edite `data/products.json` seguindo a estrutura:

```json
{
  "id": "unique-id",
  "name": "Nome do Modelo",
  "brand": "Marca",
## 🎨 Personalização Visual

### Cores (CSS Variables)

```css
:root {
  --color-centauro-orange: #FF6B00;
  --color-centauro-gold: #FFD700;
  --color-electric-blue: #00D4FF;
  --color-cyan: #00FFFF;
  /* ... */
}
```

### Fontes

- **Display**: Orbitron (títulos, branding)
- **UI**: Rajdhani (interface, textos)
- **Mono**: JetBrains Mono (dados técnicos)

## 🔧 Otimizações para Quest 3S

- Geometrias simples (Box, Cylinder, Plane)
- Texturas comprimidas / Canvas textures
- Sem sombras em tempo real (baked)
- Partículas limitadas (2000 max)
- Instancing para objetos repetidos
- Carregamento progressivo de texturas
- Level of Detail (LOD) implícito via distância
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`

## 📱 Compatibilidade

| Plataforma | Status |
|------------|--------|
| Chrome Desktop | ✅ Completo |
| Firefox Desktop | ✅ Completo |
| Safari Desktop | ⚠️ WebXR limitado |
| Edge Desktop | ✅ Completo |
| Meta Quest Browser | ✅ Completo |
| Mobile Chrome | ✅ Touch funcionando |
| Mobile Safari | ⚠️ Sem WebXR |

## ⚠️ Limitações Conhecidas

1. **WebXR requer HTTPS** - Não funciona em `file://` ou `http://localhost` sem certificado
2. **Imagens externas** - Dependem de CORS; use imagens locais em produção
3. **Hand Tracking** - Suporte experimental; requer flag no Chrome
4. **Performance Mobile** - Reduza qualidade gráfica em dispositivos antigos
5. **Áudio** - Não implementado nesta versão

## 📝 Licença

Projeto educacional sem fins comerciais. Imagens de produtos são ilustrativas (Unsplash). Especificações baseadas em informações públicas dos fabricantes.

## 🤝 Contribuição

1. Fork o projeto
2. Crie branch: `git checkout -b feature/nova-funcionalidade`
3. Commit: `git commit -m 'Add nova funcionalidade'`
4. Push: `git push origin feature/nova-funcionalidade`
5. Abra Pull Request

## 📞 Suporte

- Issues: GitHub Issues
- Documentação: Wiki do repositório

---

**Desenvolvido com ❤️ para a comunidade de corredores e entusiastas de VR**

*Centauro VR - Future Running Showroom v1.0.0*
  "category": "Categoria",
  "image": "URL_da_imagem",
  "description": "Descrição...",
  "technologies": ["Tech1", "Tech2"],
  "specs": { "weight": "270g", "drop": "8mm", ... },
  "usage": "Indicação de uso...",
  "strengths": ["Ponto forte 1", "Ponto forte 2"],
  "highlight": true/false,
  "releaseYear": 2024
}
```
Acesse `http://localhost:8000`

### GitHub Pages

1. Faça fork/clone deste repositório
2. Vá em **Settings > Pages**
3. Source: **Deploy from a branch**
4. Branch: **main** / **root**
5. Save
6. Acesse `https://SEU-USUARIO.github.io/NOME-DO-REPO/`

> **Importante**: WebXR requer HTTPS. GitHub Pages fornece HTTPS automaticamente.
- **Painéis Holográficos**: Informações técnicas, tecnologias e comparações
- **Otimizado para Performance**: 72 FPS alvo no Quest 3S
- **Sem Backend**: Funciona 100% no GitHub Pages
