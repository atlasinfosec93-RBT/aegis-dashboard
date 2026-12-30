# AEGIS Cybersecurity Dashboard

> A premium, futuristic cybersecurity dashboard for Linux systems with real-time monitoring, security auditing, and professional-grade visualizations.

![AEGIS Dashboard Preview](docs/images/dashboard-preview.png)

## Features

### System Monitoring
- **Real-time CPU, Memory, Disk, Network metrics** with historical charts
- **Per-core CPU utilization** with frequency and temperature monitoring
- **Memory breakdown** (used, cached, buffers, swap)
- **Disk I/O statistics** per partition
- **Network throughput** with interface-level detail
- **Battery health** monitoring (capacity, cycles, wear level)
- **Process management** with search, filter, and sort

### Security Auditing
- **Firewall status** (UFW/iptables) with rule visualization
- **SSH configuration audit** with hardening recommendations
- **Open port scanning** with process identification
- **Security updates** tracking with CVE references
- **System audit** (Lynis-inspired) with scoring across categories
- **Real-time security alerts** with severity levels

### Reporting
- **Exportable reports** in PDF, JSON, and CSV formats
- **Scheduled reports** with cron-like scheduling
- **Customizable sections** and time ranges
- **Report history** with download management

### User Experience
- **Dark, professional theme** with glassmorphism effects
- **Responsive design** (desktop, tablet, mobile)
- **Real-time WebSocket updates** with automatic fallback
- **Keyboard shortcuts** and accessibility support
- **Reduced motion** and high contrast support

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS (custom design system) |
| Charts | Recharts |
| State | Zustand |
| Icons | Lucide React |
| Backend | Python 3.11+, FastAPI |
| System Metrics | psutil |
| Real-time | WebSockets |
| Container | Docker, Docker Compose |

## Quick Start

### Prerequisites
- Docker & Docker Compose (recommended)
- OR: Node.js 20+, Python 3.11+

### Using Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/aegis-dashboard.git
cd aegis-dashboard

# Generate API key (optional but recommended)
export AEGIS_API_KEY=$(openssl rand -base64 32)

# Start all services
docker-compose up -d

# Access dashboard at http://localhost
```

### Manual Development Setup

#### Backend
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create `.env` file in project root:

```env
# Backend
AEGIS_API_KEY=your-secure-api-key-here
DEBUG=true
ALLOWED_ORIGINS=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

## Project Structure

```
aegis-dashboard/
├── frontend/                 # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Dashboard pages
│   │   ├── hooks/           # Custom React hooks
│   │   ├── services/        # API services
│   │   ├── store/           # Zustand stores
│   │   ├── types/           # TypeScript types
│   │   ├── utils/           # Utilities
│   │   └── styles/          # Global styles
│   └── ...
├── backend/                  # Python FastAPI
│   ├── app/
│   │   ├── api/             # API routes
│   │   ├── core/            # Config, security, exceptions
│   │   ├── services/        # System/security monitoring
│   │   └── models/          # Pydantic models
│   └── ...
├── docker-compose.yml
├── nginx.conf
└── README.md
```

## API Documentation

When running locally, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/system/overview` | Complete system overview |
| `GET /api/v1/system/cpu` | CPU details |
| `GET /api/v1/system/memory` | Memory details |
| `GET /api/v1/system/disk` | Disk partitions |
| `GET /api/v1/system/network` | Network interfaces |
| `GET /api/v1/system/battery` | Battery info |
| `GET /api/v1/system/processes` | Process list |
| `GET /api/v1/security/overview` | Security overview |
| `GET /api/v1/security/firewall` | Firewall status |
| `GET /api/v1/security/ssh` | SSH configuration |
| `GET /api/v1/security/ports` | Open ports |
| `GET /api/v1/security/updates` | Security updates |
| `GET /api/v1/security/audit` | System audit |
| `GET /api/v1/reports/history` | Report history |
| `POST /api/v1/reports/generate` | Generate report |
| `WS /api/v1/ws/metrics` | Real-time metrics |
| `WS /api/v1/ws/alerts` | Security alerts |

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + B` | Toggle sidebar |
| `Escape` | Close modals/dropdowns |
| `Tab` | Navigate focusable elements |

## Accessibility

- WCAG 2.1 AA compliant
- Keyboard navigable
- Screen reader compatible
- Reduced motion support (`prefers-reduced-motion`)
- High contrast mode support
- Focus visible styles

## Performance

Optimized for modest hardware:
- **Target**: Intel i5-6300U, 8GB RAM, Intel Integrated Graphics
- **Frontend bundle**: < 200 KB gzipped
- **Memory usage**: < 150 MB (frontend), < 100 MB (backend)
- **CPU idle**: < 5% with dashboard open
- **60fps** chart animations

## Security

- Read-only system access (no write/execute endpoints)
- API key authentication
- Rate limiting
- CORS restrictions
- Input validation (Pydantic)
- Non-root Docker user
- No sensitive data in logs

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test` (frontend), `pytest` (backend)
5. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) for details.

## Acknowledgments

- [Lucide Icons](https://lucide.dev/)
- [Recharts](https://recharts.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [psutil](https://github.com/giampaolo/psutil)

---

<p align="center">Built with ❤️ for security professionals</p>