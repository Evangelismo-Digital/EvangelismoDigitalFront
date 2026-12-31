// DRAFT pending legal review (docs/cookie-consent-analytics-plan.md, Phase 0): written from what the
// site and the backend actually do; have it reviewed before publishing.
import type { Metadata } from 'next'
import { CookiePreferencesButton } from '@/components/consent/CookiePreferencesButton'
import { SectionLink } from '@/components/home/SectionLink'
import { JsonLd } from '@/components/seo/JsonLd'
import { buttonVariants } from '@/components/ui/button'
import { buildMetadata, type PageSeo } from '@/lib/seo'
import { pageGraph } from '@/lib/structuredData'

const PRIVACY_POLICY_UPDATED = '26 de dezembro de 2026'

const SEO: PageSeo = {
  title: 'Política de privacidade',
  description: 'Como o ApologetIA usa cookies e trata dados pessoais, e como você pode mudar sua escolha a qualquer momento.',
  path: '/privacidade',
  ogType: 'website',
}

export const metadata: Metadata = buildMetadata(SEO)

const COOKIES = [
  {
    name: 'ed_consent',
    purpose: 'Guarda a sua escolha (aceitar ou recusar) para não perguntarmos de novo a cada visita.',
    duration: '12 meses',
    when: 'Quando você escolhe uma opção',
  },
  {
    name: '__Host-ed_vid',
    purpose: 'Reconhece este navegador entre visitas, por meio de um código aleatório que não contém nome, e-mail ou outro dado seu.',
    duration: '395 dias desde a última visita',
    when: 'Somente se você aceitar',
  },
  {
    name: '__Host-ed_sid',
    purpose: 'Agrupa as páginas lidas numa mesma visita.',
    duration: '30 minutos sem atividade',
    when: 'Somente se você aceitar',
  },
]

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={pageGraph({ path: SEO.path, name: SEO.title, description: SEO.description, breadcrumb: SEO.title })} />
      <article className="mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14">
        <header className="border-b pb-6">
          <p className="text-sm font-semibold tracking-wide text-brand uppercase">Privacidade</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-primary sm:text-5xl">Política de privacidade</h1>
          <p className="mt-3 text-sm text-muted-foreground">{`Última atualização: ${PRIVACY_POLICY_UPDATED}`}</p>
        </header>

        <div className="prose mt-8 max-w-none prose-slate prose-headings:tracking-tight prose-headings:text-primary prose-a:text-primary prose-a:underline-offset-4 prose-strong:text-foreground">
          <p>
            Esta política explica quais dados o site <strong>ApologetIA</strong> (findhope.digital) coleta, para quê, por quanto
            tempo e como você pode mudar suas escolhas, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).
          </p>

          <h2>Cookies</h2>
          <p>
            Usamos apenas cookies próprios, sem cookies de publicidade ou de redes sociais. Os cookies de medição só são criados se você
            clicar em “Aceitar” no aviso de cookies. Se você recusar, ou se o seu navegador enviar o sinal Global Privacy Control, nenhum
            deles é criado.
          </p>
          {/* Scrolls sideways on phones, so keyboard users can reach it too. */}
          <div className="not-prose my-6 overflow-x-auto rounded-xl border bg-card" tabIndex={0} role="region" aria-label="Cookies usados neste site">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Cookies usados neste site</caption>
              <thead className="bg-muted text-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Cookie
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Para que serve
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Duração
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Quando é criado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y align-top text-muted-foreground">
                {COOKIES.map((cookie) => (
                  <tr key={cookie.name}>
                    <th scope="row" className="px-4 py-3 font-normal text-foreground">
                      <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap">{cookie.name}</code>
                    </th>
                    <td className="px-4 py-3">{cookie.purpose}</td>
                    <td className="px-4 py-3">{cookie.duration}</td>
                    <td className="px-4 py-3">{cookie.when}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>O que medimos, se você aceitar</h2>
          <ul>
            <li>As páginas e os artigos que você abre, por quanto tempo os lê (só enquanto a aba está visível) e até onde rola a página.</li>
            <li>Nas buscas de igrejas: se você vai a pé ou por transporte e se encontramos igrejas. O CEP não entra nessa medição.</li>
            <li>Cliques em links que levam a outros sites (como o Google Maps): registramos apenas o site de destino.</li>
            <li>No formulário de contato: que ele foi iniciado e enviado, nunca o que você escreveu.</li>
            <li>
              Dados técnicos da visita: tipo de navegador, sistema e aparelho, idioma, a página de entrada, o site de onde você veio e
              parâmetros de campanha (utm). O endereço IP é gravado já reduzido: a parte final é descartada antes, o que impede identificar
              a sua conexão.
            </li>
          </ul>
          <p>
            Usamos essas informações somente para entender quais conteúdos ajudam as pessoas e melhorar o site. Não as vendemos e não as
            usamos para publicidade. O uso dos recursos de acessibilidade não é medido.
          </p>

          <h2>Outros dados que você nos envia</h2>
          <ul>
            <li>
              <strong>Busca de igrejas:</strong> o CEP, o e-mail e, se você quiser, o telefone que você informa são enviados à nossa equipe
              para que possamos ajudar você a conhecer uma igreja, pela nossa infraestrutura de e-mail na Cloudflare.
            </li>
            <li>
              <strong>Formulário de contato:</strong> nome, sobrenome, e-mail, telefone (se informado) e as informações que você escolher
              enviar são encaminhados à nossa equipe pelo serviço de e-mail transacional Brevo e guardados no nosso banco de dados, com a
              data e o endereço IP do envio. Se você marcar a opção de receber e-mails do ApologetIA, enviamos também o seu nome, sobrenome
              e e-mail ao Constant Contact, o serviço que usamos para mandar esses e-mails. Você pode cancelar a qualquer momento pelo link
              no final de cada e-mail.
            </li>
            <li>
              <strong>Informação religiosa:</strong> contar que você tomou uma decisão por Jesus é opcional e revela a sua fé, um dado
              pessoal sensível. Só recebemos essa informação se você declarar que é maior de 18 anos e autorizar o uso, e a usamos apenas
              para entrar em contato com você. Guardamos também a data dessa autorização e a versão do texto que você aceitou.
            </li>
            <li>
              <strong>Resultados da busca no seu navegador:</strong> para agilizar novas buscas, as igrejas encontradas ficam guardadas no
              armazenamento local do seu navegador (não é um cookie e não é enviado a ninguém) por até 7 dias.
            </li>
            <li>
              <strong>Fontes do site:</strong> as fontes são servidas pelo próprio site; o seu navegador não as baixa de serviços de
              terceiros.
            </li>
          </ul>

          <h2>Acessibilidade</h2>
          <ul>
            <li>
              <strong>Preferências de acessibilidade:</strong> o tamanho do texto, o alto contraste, a redução de movimento e a fonte mais
              legível que você escolher ficam guardados no armazenamento local do seu navegador. Não são cookies, não são enviados a
              ninguém e servem apenas para manter suas escolhas entre visitas.
            </li>
            <li>
              <strong>Ouvir página:</strong> a leitura em voz alta usa a voz do próprio navegador. Damos preferência a vozes instaladas no
              aparelho; se não houver nenhuma em português, o navegador pode usar uma voz online do seu fabricante (como Google, Apple ou
              Microsoft), que recebe o texto lido: apenas o conteúdo público da página, nunca o que você digita nos formulários.
            </li>
          </ul>

          <h2>Base legal</h2>
          <p>
            Os cookies de medição dependem do seu consentimento (art. 7º, I, da LGPD), que você pode retirar a qualquer momento. Os dados
            dos formulários são tratados para atender ao pedido que você mesmo faz ao enviá-los. Os e-mails do ApologetIA dependem do seu
            consentimento, dado ao marcar a opção no formulário. A informação religiosa depende do seu consentimento específico (art. 11,
            I, da LGPD), dado em uma opção separada e somente por maiores de 18 anos. Você pode retirá-lo quando quiser, pelo formulário de
            contato.
          </p>

          <h2>Por quanto tempo guardamos</h2>
          <ul>
            <li>Registros de páginas lidas e de visitas: até 425 dias.</li>
            <li>O identificador do navegador: apagado após 395 dias sem nenhuma visita.</li>
            <li>A sua escolha sobre cookies: 12 meses, depois perguntamos de novo.</li>
            <li>
              Os dados do formulário de contato: sem prazo definido. Não são apagados automaticamente; você pode pedir a eliminação quando
              quiser.
            </li>
            <li>Registros de acesso de quem tem conta (data, endereço IP e navegador): 6 meses.</li>
          </ul>

          <h2>Como mudar sua escolha</h2>
          <p>
            A qualquer momento, em “Preferências de cookies”, no rodapé de todas as páginas. Se você recusar depois de ter aceitado,
            apagamos os cookies de medição deste navegador e os dados de medição ligados a ele.
          </p>
          <p className="not-prose">
            <CookiePreferencesButton className={buttonVariants({ variant: 'outline' })} />
          </p>

          <h2>Seus direitos</h2>
          <p>
            {'Pela LGPD, você pode pedir a confirmação de que tratamos seus dados, o acesso a eles, a correção, a anonimização ou a ' +
              'eliminação, informações sobre com quem os compartilhamos e a revogação do consentimento. Para isso, escreva para nós pelo '}
            <SectionLink section="contato">formulário de contato</SectionLink>.
          </p>

          <h2>Com quem compartilhamos</h2>
          <p>
            Somente com os serviços que fazem o site funcionar: a hospedagem do site e da nossa API, a Cloudflare (roteamento e envio de
            notificações de busca de igrejas), o Brevo (envio de e-mails de contato e boas-vindas) e o Constant Contact (envio de e-mails,
            somente para quem marcou a opção). Não vendemos dados pessoais.
          </p>

          <h2>Alterações</h2>
          <p>
            Se esta política mudar de forma relevante, a data acima será atualizada e, quando a mudança afetar os cookies, pediremos a sua
            escolha de novo.
          </p>
        </div>
      </article>
    </>
  )
}
