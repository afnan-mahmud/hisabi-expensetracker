# Money App Backend

Bangladesh-specific daily money management app backend built with Express.js + MongoDB.

## Setup

```bash
npm install
cp .env.example .env
# .env ফাইলে MONGODB_URI এবং JWT_SECRET দিন
npm run seed      # BD category presets insert করবে
npm run dev       # Development server চালু করবে
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | নতুন account |
| POST | `/api/auth/login` | Login (phone/email + password) |
| POST | `/api/auth/refresh` | Access token refresh |
| POST | `/api/auth/logout` | Logout |
| GET  | `/api/auth/me` | Profile দেখা |
| PATCH | `/api/auth/me` | Profile update |

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/transactions` | List (filter: type, categoryId, source, startDate, endDate, page, limit) |
| POST | `/api/transactions` | নতুন transaction |
| PATCH | `/api/transactions/:id` | Update |
| DELETE | `/api/transactions/:id` | Delete |
| GET  | `/api/transactions/summary` | Dashboard summary (period: daily/weekly/monthly) |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/breakdown` | Category breakdown (startDate, endDate, type) |
| GET | `/api/reports/trend` | Daily/weekly trend (startDate, endDate, groupBy: day/week/month) |
| GET | `/api/reports/salary-ratio` | Salary ratio analysis (month, year) |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/categories` | All categories (system + custom) |
| POST | `/api/categories` | Custom category বানানো |
| DELETE | `/api/categories/:id` | Custom category delete |

### Loans (ঋণ ট্র্যাকার)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/loans` | List loans (loanType: lent/borrowed, isSettled) |
| POST | `/api/loans` | নতুন loan |
| PATCH | `/api/loans/:id/pay` | Payment record করা |
| DELETE | `/api/loans/:id` | Delete |

## Signup Request Body Example

```json
{
  "name": "রাহেলা বেগম",
  "phone": "01712345678",
  "email": "rahela@example.com",
  "password": "secret123",
  "profession": "job_holder",
  "jobTitle": "Software Engineer",
  "monthlySalary": 50000
}
```

## Transaction Sources
`cash` | `bkash` | `nagad` | `rocket` | `bank` | `card` | `other`
