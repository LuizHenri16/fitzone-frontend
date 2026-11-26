import { NextRequest, NextResponse } from "next/server";

interface License {
  id: number;
  license: string;
  price: number;
}

interface CustomerRecord {
  id: number;
  name: string;
  cpf: string;
  customerBirthDay: string;
  lastPaymentDate: string | null;
  customerContact: {
    telephoneValue: string;
    emergencyTelephoneValue: string;
  };
  customerComplementInformation: {
    weight: number;
    height: number;
    healthhistory: string;
  };
  customerAddress: {
    address: string;
  };
  email: string;
  status: string;
  license: License;
}

interface PaymentRecord {
  id: number;
  lastPayment: string;
  customerId: number;
}

interface ExpenseRecord {
  id: number;
  description: string;
  value: number;
  date: string;
}

interface UserRecord {
  id: number;
  username: string;
  password: string;
  access: string;
}

const LICENSES: Record<string, License> = {
  Mensal: { id: 1, license: "Mensal", price: 120 },
  Quizenal: { id: 2, license: "Quizenal", price: 70 },
};

function toIsoDate(input: string): string {
  if (!input) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
  const match = input.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  return new Date().toISOString().slice(0, 10);
}

const todayIso = new Date().toISOString().slice(0, 10);

// Persist in-memory state across Next.js dev reloads via globalThis
const globalStore = globalThis as typeof globalThis & {
  __fitzoneMockStore?: {
    users: UserRecord[];
    customers: CustomerRecord[];
    payments: PaymentRecord[];
    expenses: ExpenseRecord[];
    nextUserId: number;
    nextCustomerId: number;
    nextPaymentId: number;
    nextExpenseId: number;
  };
};

if (!globalStore.__fitzoneMockStore) {
  globalStore.__fitzoneMockStore = {
    users: [
      { id: 1, username: "admin", password: "123", access: "Total" },
      { id: 2, username: "recepcao", password: "123", access: "Parcial" },
    ],
    customers: [
      {
        id: 1,
        name: "Maria Silva",
        cpf: "123.456.789-00",
        customerBirthDay: todayIso,
        lastPaymentDate: todayIso,
        customerContact: {
          telephoneValue: "(71) 99123-4567",
          emergencyTelephoneValue: "(71) 99876-5432",
        },
        customerComplementInformation: {
          weight: 64,
          height: 1.68,
          healthhistory: "Nenhum",
        },
        customerAddress: { address: "Rua das Flores, 120" },
        email: "maria.silva@email.com",
        status: "Ativo",
        license: LICENSES.Mensal,
      },
      {
        id: 2,
        name: "João Santos",
        cpf: "234.567.890-11",
        customerBirthDay: "1996-05-14",
        lastPaymentDate: todayIso,
        customerContact: {
          telephoneValue: "(71) 99234-5678",
          emergencyTelephoneValue: "(71) 99765-4321",
        },
        customerComplementInformation: {
          weight: 78,
          height: 1.79,
          healthhistory: "Apto para atividades",
        },
        customerAddress: { address: "Av. Central, 450" },
        email: "joao.santos@email.com",
        status: "Ativo",
        license: LICENSES.Mensal,
      },
      {
        id: 3,
        name: "Ana Costa",
        cpf: "345.678.901-22",
        customerBirthDay: "1999-11-03",
        lastPaymentDate: null,
        customerContact: {
          telephoneValue: "(71) 99345-6789",
          emergencyTelephoneValue: "(71) 99654-3210",
        },
        customerComplementInformation: {
          weight: 59,
          height: 1.63,
          healthhistory: "Nenhum",
        },
        customerAddress: { address: "Rua Bahia, 88" },
        email: "ana.costa@email.com",
        status: "Inativo",
        license: LICENSES.Quizenal,
      },
    ],
    payments: [
      { id: 1, lastPayment: todayIso, customerId: 1 },
      { id: 2, lastPayment: todayIso, customerId: 2 },
    ],
    expenses: [
      { id: 1, description: "Energia Elétrica", value: 420, date: todayIso },
      { id: 2, description: "Manutenção Equipamentos", value: 250, date: todayIso },
    ],
    nextUserId: 3,
    nextCustomerId: 4,
    nextPaymentId: 3,
    nextExpenseId: 3,
  };
}

const store = globalStore.__fitzoneMockStore;

function paginate<T>(items: T[], page: number, size: number) {
  const safeSize = size > 0 ? size : 10;
  const totalElements = items.length;
  const totalPages = Math.ceil(totalElements / safeSize);
  const safePage = Math.max(0, page);
  const start = safePage * safeSize;
  const content = items.slice(start, start + safeSize);

  return {
    content,
    pageable: { pageNumber: safePage, pageSize: safeSize },
    last: totalPages === 0 || safePage >= totalPages - 1,
    totalPages,
    totalElements,
    size: safeSize,
    number: safePage,
    first: safePage === 0,
    numberOfElements: content.length,
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const path = "/" + slug.join("/");
  const searchParams = request.nextUrl.searchParams;
  const page = Number(searchParams.get("page") ?? "0");
  const size = Number(searchParams.get("size") ?? "10");

  if (path === "/customer/birthday") {
    const todayMonthDay = new Date().toISOString().slice(5, 10);
    const birthdayCustomer =
      store.customers.find((c) => c.customerBirthDay.slice(5, 10) === todayMonthDay) ||
      store.customers[0];
    if (!birthdayCustomer) {
      return new NextResponse(null, { status: 204 });
    }
    return NextResponse.json({ name: birthdayCustomer.name });
  }

  if (path === "/customer/activecustomers") {
    const ativos = store.customers.filter((c) => c.status === "Ativo").length;
    return NextResponse.json({ ativos });
  }

  if (path === "/customer/registeredcustomers") {
    return NextResponse.json({ registrados: store.customers.length });
  }

  if (path === "/customer/payment") {
    const list = store.customers.map((c) => ({
      id: String(c.id),
      name: c.name,
      email: c.email,
      license: { license: c.license.license, price: c.license.price },
      lastPaymentDate: c.lastPaymentDate,
    }));
    return NextResponse.json(list);
  }

  if (path === "/customer") {
    const items = store.customers.map((c) => ({
      id: String(c.id),
      name: c.name,
      status: c.status,
    }));
    return NextResponse.json(paginate(items, page, size));
  }

  if (slug[0] === "customer" && slug.length === 2) {
    const id = Number(slug[1]);
    const customer = store.customers.find((c) => c.id === id);
    if (!customer) {
      return NextResponse.json({ error: "Aluno não encontrado" }, { status: 404 });
    }
    return NextResponse.json({ customer });
  }

  if (path === "/finance/payment/total") {
    const valor = store.payments.reduce((acc, p) => {
      const cust = store.customers.find((c) => c.id === p.customerId);
      return acc + (cust?.license.price ?? 0);
    }, 0);
    return NextResponse.json({ valor });
  }

  if (path === "/finance/expense/total") {
    const valor = store.expenses.reduce((acc, e) => acc + Number(e.value || 0), 0);
    return NextResponse.json({ valor });
  }

  if (path === "/finance/payment") {
    const items = store.payments.map((p) => {
      const cust = store.customers.find((c) => c.id === p.customerId);
      return {
        id: p.id,
        lastPayment: p.lastPayment,
        customer: {
          name: cust?.name ?? "Aluno",
          email: cust?.email ?? "",
          license: cust?.license ?? LICENSES.Mensal,
        },
      };
    });
    return NextResponse.json(paginate(items, page, size));
  }

  if (path === "/finance/expense") {
    const items = store.expenses.map((e) => ({
      id: String(e.id),
      description: e.description,
      value: e.value,
      date: e.date,
    }));
    return NextResponse.json(paginate(items, page, size));
  }

  if (path === "/user") {
    const users = store.users.map((u) => ({
      id: String(u.id),
      username: u.username,
      access: u.access,
    }));
    return NextResponse.json(users);
  }

  return NextResponse.json({ error: "Endpoint não encontrado" }, { status: 404 });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const path = "/" + slug.join("/");
  const body = await request.json().catch(() => ({}));

  if (path === "/login") {
    const username = String(body.username || "").trim();
    if (!username) {
      return NextResponse.json({ message: "Usuário obrigatório" }, { status: 400 });
    }
    const existing = store.users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    const user = existing ?? {
      id: 1,
      username,
      password: "",
      access: "Total",
    };

    return NextResponse.json({
      accessToken: `mock-token-${user.id}`,
      id: user.id,
      username: user.username,
      access: user.access,
    });
  }

  if (path === "/customer") {
    const licenseObj = LICENSES[body.license] ?? LICENSES.Mensal;
    const newCustomer: CustomerRecord = {
      id: store.nextCustomerId++,
      name: String(body.name || ""),
      cpf: String(body.cpf || ""),
      customerBirthDay: toIsoDate(String(body.birthday || "")),
      lastPaymentDate: null,
      customerContact: {
        telephoneValue: String(body.telephoneNumber || ""),
        emergencyTelephoneValue: String(
          body.EmergencyTelephoneNumber || body.emergencyTelephoneNumber || ""
        ),
      },
      customerComplementInformation: {
        weight: Number(body.weight || 0),
        height: Number(body.height || 0),
        healthhistory: String(body.healthHistory || ""),
      },
      customerAddress: {
        address: String(body.address || ""),
      },
      email: String(body.email || ""),
      status: "Ativo",
      license: licenseObj,
    };
    store.customers.push(newCustomer);
    return NextResponse.json({ customer: newCustomer }, { status: 201 });
  }

  if (slug[0] === "finance" && slug[1] === "payment" && slug.length === 3) {
    const customerId = Number(slug[2]);
    const customer = store.customers.find((c) => c.id === customerId);
    if (!customer) {
      return NextResponse.json({ error: "Aluno não encontrado" }, { status: 404 });
    }
    const today = new Date().toISOString().slice(0, 10);
    customer.lastPaymentDate = today;
    customer.status = "Ativo";
    const payment: PaymentRecord = {
      id: store.nextPaymentId++,
      lastPayment: today,
      customerId,
    };
    store.payments.unshift(payment);
    return NextResponse.json(payment, { status: 201 });
  }

  if (path === "/finance/expense") {
    const expense: ExpenseRecord = {
      id: store.nextExpenseId++,
      description: String(body.description || ""),
      value: Number(body.value || 0),
      date: toIsoDate(String(body.date || "")),
    };
    store.expenses.unshift(expense);
    return NextResponse.json(expense, { status: 201 });
  }

  if (path === "/user") {
    const newUser: UserRecord = {
      id: store.nextUserId++,
      username: String(body.username || ""),
      password: String(body.password || ""),
      access: body.access === "Parcial" ? "Parcial" : "Total",
    };
    store.users.push(newUser);
    return NextResponse.json(
      { id: String(newUser.id), username: newUser.username, access: newUser.access },
      { status: 201 }
    );
  }

  return NextResponse.json({ error: "Endpoint não encontrado" }, { status: 404 });
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  const body = await request.json().catch(() => ({}));

  if (slug[0] === "customer" && slug.length === 2) {
    const id = Number(slug[1]);
    const customer = store.customers.find((c) => c.id === id);
    if (!customer) {
      return NextResponse.json({ error: "Aluno não encontrado" }, { status: 404 });
    }
    const licenseObj = LICENSES[body.license] ?? customer.license;
    customer.name = String(body.name ?? customer.name);
    customer.cpf = String(body.cpf ?? customer.cpf);
    customer.customerBirthDay = toIsoDate(
      String(body.birthday || body.birthDay || customer.customerBirthDay)
    );
    customer.customerContact = {
      telephoneValue: String(
        body.telephoneNumber ?? customer.customerContact.telephoneValue
      ),
      emergencyTelephoneValue: String(
        body.emergencyTelephoneNumber ??
          customer.customerContact.emergencyTelephoneValue
      ),
    };
    customer.customerComplementInformation = {
      weight: Number(body.weight ?? customer.customerComplementInformation.weight),
      height: Number(body.height ?? customer.customerComplementInformation.height),
      healthhistory: String(
        body.healthHistory ?? customer.customerComplementInformation.healthhistory
      ),
    };
    customer.customerAddress = {
      address: String(body.address ?? customer.customerAddress.address),
    };
    customer.email = String(body.email ?? customer.email);
    customer.status =
      body.status && body.status !== "Selecionar" ? String(body.status) : customer.status;
    customer.license = licenseObj;

    return NextResponse.json({ customer });
  }

  if (slug[0] === "user" && slug.length === 2) {
    const id = Number(slug[1]);
    const user = store.users.find((u) => u.id === id);
    if (!user) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
    }
    user.username = String(body.username ?? user.username);
    if (body.password) {
      user.password = String(body.password);
    }
    if (body.access && body.access !== "Selecionar") {
      user.access = String(body.access);
    }
    return NextResponse.json({
      id: String(user.id),
      username: user.username,
      access: user.access,
    });
  }

  return NextResponse.json({ error: "Endpoint não encontrado" }, { status: 404 });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;

  if (slug[0] === "customer" && slug.length === 2) {
    const id = Number(slug[1]);
    const idx = store.customers.findIndex((c) => c.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Aluno não encontrado" }, { status: 404 });
    }
    store.customers.splice(idx, 1);
    return NextResponse.json({ deleted: true });
  }

  if (slug[0] === "user" && slug.length === 2) {
    const id = Number(slug[1]);
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
    }
    store.users.splice(idx, 1);
    return NextResponse.json({ deleted: true });
  }

  return NextResponse.json({ error: "Endpoint não encontrado" }, { status: 404 });
}
