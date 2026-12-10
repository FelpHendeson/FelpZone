import { expect, test, type BrowserContext, type Page } from "@playwright/test";

// Fluxo completo com duas pessoas: cadastro, digital (autenticador virtual),
// convite, dívida em dinheiro e favor, pagamento em troca e cancelamento.

const run = Date.now().toString(36);
const PASSWORD = "senha-de-teste-e2e";

async function virtualAuthenticator(context: BrowserContext, page: Page) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
}

async function signup(page: Page, name: string, username: string) {
  await page.getByLabel("Seu nome").fill(name);
  await page.getByLabel("Usuário").fill(username);
  await page.getByLabel("Senha").fill(PASSWORD);
  await page.getByRole("button", { name: "Criar conta" }).click();
}

test("duas pessoas anotam, pagam e cancelam dívidas", async ({ browser }) => {
  // ---------- Ana cria a conta, ativa a digital e cria o grupo ----------
  const anaCtx = await browser.newContext();
  const ana = await anaCtx.newPage();
  await virtualAuthenticator(anaCtx, ana);

  await ana.goto("/cadastrar");
  await signup(ana, "Ana", `ana${run}`);
  await expect(ana.getByRole("heading", { name: "Seus grupos" })).toBeVisible();
  await ana.getByRole("button", { name: "Ativar agora" }).click();
  await expect(ana.getByText("Pronto! Da próxima vez")).toBeVisible();

  await ana.getByLabel("Nome do grupo").fill("Casal E2E");
  await ana.getByRole("button", { name: "Criar grupo" }).click();
  await expect(ana.getByRole("heading", { name: "Casal E2E" })).toBeVisible();
  const code = (await ana.locator(".invite-code").first().textContent())!.trim();
  expect(code).toMatch(/^[A-Z0-9]{8}$/);

  // ---------- Bia recebe o convite, cria a conta e entra ----------
  const biaCtx = await browser.newContext();
  const bia = await biaCtx.newPage();
  await bia.goto(`/convite/${code}`);
  await expect(bia.getByRole("heading", { name: "Casal E2E" })).toBeVisible();
  await bia.getByRole("link", { name: "Criar conta" }).click();
  await signup(bia, "Bia", `bia${run}`);
  await bia.getByRole("button", { name: "Entrar no grupo" }).click();
  await expect(bia.getByRole("heading", { name: "Casal E2E" })).toBeVisible();

  // ---------- Bia anota: ela deve R$ 50 do lanche para Ana ----------
  await bia.getByRole("link", { name: "+ Nova dívida" }).click();
  await bia.getByRole("button", { name: /Inverter/ }).click(); // padrão é "Ana deve para você"
  await bia.getByLabel("Valor").fill("50");
  await bia.getByLabel(/Do quê/).fill("Lanche");
  await bia.getByRole("button", { name: "Anotar dívida" }).click();
  await expect(bia.getByText("Você deve para Ana")).toBeVisible();
  await expect(bia.locator(".what")).toHaveText("R$ 50,00");
  await expect(bia.getByText("Só Ana pode marcar")).toBeVisible();
  await expect(bia.getByRole("button", { name: "Marcar como paga" })).toHaveCount(0);

  // ---------- Bia anota: Ana deve um abraço para ela ----------
  await bia.goto(bia.url().replace(/\/dividas\/.*/, "/"));
  await bia.getByRole("link", { name: /Casal E2E/ }).click();
  await bia.getByRole("link", { name: "+ Nova dívida" }).click();
  await bia.locator("label.chip", { hasText: "Carinho" }).click();
  await bia.getByRole("button", { name: "Um abraço" }).click();
  await bia.getByRole("button", { name: "Anotar dívida" }).click();
  await expect(bia.getByText("Ana te deve")).toBeVisible();
  const hugUrl = bia.url();

  // ---------- Ana marca o lanche como pago em troca de um jantar ----------
  await ana.reload();
  await expect(ana.getByText("R$ 50,00").first()).toBeVisible();
  await ana.getByRole("link", { name: /R\$ 50,00/ }).click();
  await ana.getByRole("button", { name: "Marcar como paga" }).click();
  await ana.getByText("Em troca de outra coisa").click();
  await ana.getByLabel("Pagou em troca de quê?").fill("Me pagou um jantar");
  await ana.getByRole("button", { name: "Confirmar pagamento" }).click();
  await expect(ana.getByText("Paga em troca de outra coisa")).toBeVisible();
  await expect(ana.getByText("“Me pagou um jantar”").first()).toBeVisible();
  await expect(ana.getByRole("button", { name: "Marcar como paga" })).toHaveCount(0);

  // ---------- Bia cancela o abraço, com motivo ----------
  await bia.goto(hugUrl.replace("?criada=1", ""));
  await bia.getByRole("button", { name: "Cancelar dívida" }).click();
  await bia.getByLabel("Motivo").fill("Já ganhei vários");
  await bia.getByRole("button", { name: "Confirmar cancelamento" }).click();
  await expect(bia.getByRole("heading", { name: /Cancelada/ })).toBeVisible();
  await expect(bia.getByText("cancelou a dívida")).toBeVisible();

  // ---------- As duas encerradas continuam visíveis em "Todas" ----------
  await ana.goto(ana.url().replace(/\/dividas\/.*/, "/"));
  await ana.getByRole("link", { name: /Casal E2E/ }).click();
  await expect(ana.getByText("Ninguém deve nada a ninguém")).toBeVisible();
  await ana.getByRole("link", { name: /Todas/ }).click();
  await expect(ana.locator(".list-item")).toHaveCount(2);

  // ---------- Senha errada, depois entrada só com a digital ----------
  await ana.goto("/conta");
  await ana.getByRole("button", { name: "Sair da conta" }).click();
  await ana.getByLabel("Usuário").fill(`ana${run}`);
  await ana.getByLabel("Senha").fill("errada123");
  await ana.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(ana.getByText("Usuário ou senha incorretos.")).toBeVisible();
  await ana.getByRole("button", { name: /Entrar com digital/ }).click();
  await expect(ana.getByRole("heading", { name: "Seus grupos" })).toBeVisible();
  await expect(ana.getByText("Olá, Ana")).toBeVisible();

  await anaCtx.close();
  await biaCtx.close();
});
