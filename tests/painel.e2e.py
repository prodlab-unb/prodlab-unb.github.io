"""Testes ponta a ponta do painel (Playwright).
O robô usa o painel como uma pessoa: login, ficha, visita, resultados, plano com IA, PDF e celular.
Supabase e Gemini são simulados: nada toca no banco real. Rode com:  npm run test:e2e
"""
import json, re, subprocess, time, sys, os, socket
from playwright.sync_api import sync_playwright
REPO=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
L=os.path.join(REPO,'node_modules')+'/'
OUT=os.path.join(REPO,'tests','saida')+'/'; os.makedirs(OUT,exist_ok=True)
CONFIG_TESTE='window.APP_CONFIG={SUPABASE_URL:"https://teste.supabase.co",SUPABASE_ANON_KEY:"chave-teste"};'
def porta_livre():
    s=socket.socket(); s.bind(('127.0.0.1',0)); p=s.getsockname()[1]; s.close(); return p
PORTA=porta_livre(); BASE=f'http://localhost:{PORTA}'
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORTA)],cwd=REPO,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
LIB={'supabase-js':L+'@supabase/supabase-js/dist/umd/supabase.js','qrcode-generator':L+'qrcode-generator/qrcode.js','html2pdf':L+'html2pdf.js/dist/html2pdf.bundle.min.js'}
DB=[]; IA={'falhar':False,'corpo':None}; OFF={'v':False}
DB.append({'id':1,'created_at':'2026-12-14T21:45:00Z','nome_restaurante':'Lanchonete Central','regiao':'','origem':'autoavaliacao','dados':None,'respostas':{'A1.1':{'nota':1},'A1.2':{'nota':'N/A'},'_respondente':{'texto':'Zé'},'_versao':'formulario-v3'}})
def rota(r):
    u=r.request.url; m=r.request.method
    if 'teste.supabase.co' in u:
        if OFF['v']: return r.abort('internetdisconnected')
        if '/auth/v1/token' in u:
            b=json.loads(r.request.post_data or '{}')
            if b.get('password')=='certa':
                return r.fulfill(status=200,content_type='application/json',body=json.dumps({'access_token':'a.b.c','token_type':'bearer','expires_in':3600,'expires_at':int(time.time())+3600,'refresh_token':'r','user':{'id':'u1','email':'yasmin.abdon@aluno.unb.br','aud':'authenticated'}}))
            return r.fulfill(status=400,content_type='application/json',body=json.dumps({'error':'invalid_grant','error_description':'Invalid login credentials','msg':'Invalid login credentials'}))
        if '/functions/v1/' in u:
            if m=='OPTIONS': return r.fulfill(status=200,headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'})
            IA['corpo']=json.loads(r.request.post_data)
            if IA['falhar']: return r.fulfill(status=500,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'erro':'GEMINI_API_KEY não configurada'}))
            acoes=[{'pratica':p['id'],'oque':'Fazer lista de compras semanal ('+p['id']+')','porque':'As compras hoje são feitas sem planejamento.','onde':'Estoque','quem':'Dono','prazo':'Curto prazo','como':'Anotar o estoque no fim do dia; montar a lista; conferir na entrega','quanto':'Sem custo','medir':'Lista usada 4 semanas seguidas','fontes':['pratica:'+p['id'],'perfil:ferramentas','fechar:desafio']} for p in IA['corpo']['praticas']]
            return r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'acoes':acoes}))
        if '/rest/v1/diagnosticos' in u:
            if m=='POST':
                b=json.loads(r.request.post_data); b=b[0] if isinstance(b,list) else b
                b['id']=len(DB)+1; b['created_at']='2026-12-16T10:00:00Z'; DB.append(b)
                return r.fulfill(status=201,content_type='application/json',body=json.dumps([b]))
            if m=='PATCH':
                i=int(re.search(r'id=eq\.(\d+)',u).group(1)); b=json.loads(r.request.post_data)
                row=next(x for x in DB if x['id']==i); row.update(b)
                return r.fulfill(status=200,content_type='application/json',body=json.dumps([row]))
            if m=='GET': return r.fulfill(status=200,content_type='application/json',body=json.dumps(DB))
        return r.fulfill(status=200,content_type='application/json',body='{}')
    for k,v in LIB.items():
        if k in u: return r.fulfill(path=v,content_type='application/javascript')
    if u.startswith(BASE) and u.split('?')[0].endswith('/config.js'): return r.fulfill(status=200,content_type='application/javascript',body=CONFIG_TESTE)
    if u.startswith('http://localhost'): return r.continue_()
    return r.abort()
res=[]
def chk(c,msg): res.append(bool(c)); print(('OK    ' if c else 'FALHA ')+msg)
erros=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    ctx=b.new_context(viewport={'width':1366,'height':768},accept_downloads=True)
    pg=ctx.new_page(); pg.route(re.compile('.*'),rota)
    pg.on('pageerror',lambda e: erros.append(str(e))); pg.on('console',lambda m: m.type=='error' and erros.append('console: '+m.text))
    pg.goto(BASE+'/intern/painel.html'); pg.wait_for_timeout(600)
    chk(pg.locator('#fLogin').count()==1,'tela de login aparece')
    pg.screenshot(path=OUT+'nb_00_login.png')
    pg.fill('#loginEmail','yasmin.abdon@aluno.unb.br'); pg.fill('#loginSenha','errada'); pg.click('#fLogin button'); pg.wait_for_timeout(500)
    chk('incorretos' in pg.inner_text('#loginErro'),'senha errada avisa')
    pg.fill('#loginSenha','certa'); pg.click('#fLogin button'); pg.wait_for_timeout(900)
    chk(pg.locator('h1',has_text='Restaurantes').count()==1,'entra em Restaurantes')
    chk('Yasmin' in pg.inner_text('.perfil'),'nome do usuário no topo')
    pg.click('.dir [data-acao="novo"]'); pg.wait_for_timeout(400)
    chk(pg.locator('h1',has_text='Ficha').count()==1,'novo restaurante abre a Ficha')
    chk(pg.input_value('[data-f="equipe"]')=='Yasmin Abdon','quem visitou preenchido')
    pg.fill('[data-f="nome"]','Sabor do Gama'); pg.fill('[data-f="endereco"]','Setor Leste Quadra 12, Gama - DF'); pg.check('[data-fb="consentimento"]',force=True)
    pg.wait_for_timeout(2200)
    chk(any(x.get('nome_restaurante')=='Sabor do Gama' and x.get('dados') for x in DB),'salvou sozinho no banco')
    chk(pg.locator('#qr svg').count()==1,'QR desenhado')
    chk(pg.locator('.mapa iframe').count()==1,'mapa aparece')
    href=pg.get_attribute('.btn.zap','href'); chk('wa.me' in href and 'responder' in href and 'extens' not in href.lower(),'link do WhatsApp sem "extensão"')
    did=pg.evaluate("location.hash.split('/')[2]")
    pg.screenshot(path=OUT+'nb_02_ficha.png',full_page=True)
    # dono responde pelo formulário (com ref)
    DB.append({'id':len(DB)+1,'created_at':'2026-12-16T09:00:00Z','nome_restaurante':'Sabor do Gama','regiao':'','origem':'autoavaliacao','dados':None,'respostas':{**{pid:{'nota':1} for pid in ['A1.1','A1.2','A3.2']},'_ref':{'texto':did},'_versao':'formulario-v3'}})
    # visita
    chk(pg.locator('[data-pf="quemRespondeu"]').count()==5,'Ficha tem "Quem respondeu"')
    pg.click('[data-pf="quemRespondeu"][data-v="RH"]'); pg.wait_for_timeout(150)
    chk(pg.get_attribute('[data-pf="quemRespondeu"][data-v="RH"]','aria-pressed')=='true','marca quem respondeu')
    pg.click('.rodape-acao a'); pg.wait_for_timeout(400)
    chk('conhecer o negócio' in pg.inner_text('.cod').lower(),'visita começa em Conhecer o negócio')
    pg.click('[data-pf="tipo"][data-v="Restaurante"]'); pg.click('[data-pf="idade"][data-v="5 a 10 anos"]'); pg.click('[data-pf="funcionarios"][data-v="16 a 30"]'); pg.fill('[data-pft="lugares"]','120')
    pg.wait_for_timeout(150); pg.screenshot(path=OUT+'nb_03a_negocio.png',full_page=True)
    pg.click('.navv a.btn:not(.cont)'); pg.wait_for_timeout(200)
    chk(pg.locator('.prog-v .seg.f').count()==1,'tela 1 do perfil fica marcada como respondida')
    pg.click('[data-pf="publico"][data-v="Famílias"]'); pg.click('[data-pf="publico"][data-v="Casais"]'); pg.fill('[data-pft="porque"]','Perto de casa e sem concorrência')
    chk(pg.locator('[data-pf="publico"].on').count()==2,'público aceita mais de um')
    pg.click('.navv a.btn:not(.cont)'); pg.wait_for_timeout(200)
    pg.click('[data-pf="apoio"][data-v="Contador"]'); pg.click('[data-pf="apoio"][data-v="Nenhum"]'); pg.wait_for_timeout(100)
    chk(pg.locator('[data-pf="apoio"].on').count()==1,'"Nenhum" desmarca as outras opções')
    pg.click('.navv a.btn:not(.cont)'); pg.wait_for_timeout(300)
    chk('Pergunta 1 de 24' in pg.inner_text('#conteudo'),'depois do perfil vem a pergunta 1')
    notas=[0,1,2,3,1,2,1,2,'N/A',0,1,2,3,2,1,0,1,2,3,2,1,1,2,1]
    for i,n in enumerate(notas):
        pg.locator(f'input[name="nota"][value="{n}"]').check(force=True)
        if i!=8: pg.locator('[data-ev]').first.check(force=True)
        if i==7: pg.fill('[data-obs]','Confere a nota na entrega, mas não anota nada. Estoque seco organizado.')
        if i==7: pg.screenshot(path=OUT+'nb_03_visita.png',full_page=True)
        if i<23: pg.click('.navv a.btn:not(.cont)'); pg.wait_for_timeout(120)
    chk(pg.locator('.navv a',has_text='Para fechar').count()==1,'última pergunta leva a "Para fechar"')
    pg.locator('.navv a',has_text='Para fechar').click(); pg.wait_for_timeout(300)
    pg.fill('[data-ab="desafio"]','Contratar e manter gente boa'); pg.wait_for_timeout(100)
    pg.evaluate('window.scrollTo(0,0)'); pg.set_viewport_size({'width':1366,'height':900}); pg.wait_for_timeout(150); pg.screenshot(path=OUT+'nb_03b_fechar.png'); pg.set_viewport_size({'width':1366,'height':768})
    pg.locator('.navv a',has_text='Ver resultados').click(); pg.wait_for_timeout(500)
    chk(pg.locator('h1',has_text='Resultados').count()==1,'abre Resultados')
    nlac=pg.locator('[data-imp][data-v="3"]').count(); chk(nlac>5,f'cartão de peso lista {nlac} lacunas')
    for i in range(nlac):
        v=['3','2','1'][i%3]; pg.locator('.imp li').nth(i).locator(f'[data-v="{v}"]').click(); pg.wait_for_timeout(60)
    chk(pg.locator('ol.prio li').count()==5,'top 5 prioridades calculadas')
    pg.locator('.blocos').scroll_into_view_if_needed(); pg.wait_for_timeout(200); pg.hover('.blocos'); pg.wait_for_timeout(150); chk(not pg.locator('#tip').is_hidden() and 'Faltam' in pg.inner_text('#tip') or 'Gerenciada' in pg.inner_text('#tip'),'tooltip da maturidade')
    pg.locator('.radar').scroll_into_view_if_needed(); pg.wait_for_timeout(200); pg.hover('.radar circle[data-tip] >> nth=2'); pg.wait_for_timeout(150); chk('A3.1' in pg.inner_text('#tip'),'tooltip do radar mostra práticas')
    pg.mouse.move(5,5)
    pg.screenshot(path=OUT+'nb_04_resultados.png',full_page=True)
    # relatório
    pg.click('.rodape-acao a'); pg.wait_for_timeout(400)
    pg.click('[data-acao="ia"]'); pg.wait_for_timeout(1200)
    chk(pg.locator('.acao-c').count()==3,'IA escreveu 3 ações')
    chk('Sabor' not in json.dumps(IA['corpo']),'nome do restaurante não vai para a IA')
    chk('Escrita pela IA' in pg.inner_text('[data-autoria="0"]'),'ação da IA mostra "Escrita pela IA"')
    chk('porque' not in IA['corpo'].get('perfil',{}) and IA['corpo'].get('perfil',{}).get('tipo')=='Restaurante','IA recebe o perfil sem o "por que abriu aqui"')
    chk(IA['corpo'].get('abertas',{}).get('desafio')=='Contratar e manter gente boa','IA recebe as respostas do "Para fechar"')
    chk(all(p.get('projeto') and p['projeto']['id'].startswith('PR') for p in IA['corpo']['praticas']),'IA recebe o projeto de cada prática')
    ft=pg.inner_text('.acao-c >> nth=0 >> .fontes-ia'); chk('A IA usou' in ft and 'Perfil: ferramentas' in ft and 'Para fechar: maior desafio' in ft,'ação mostra "A IA usou" com as fontes')
    pg.locator('.acao-c textarea[data-k="como"]').first.fill('Passo um; passo dois'); pg.wait_for_timeout(200)
    chk(pg.locator('[data-autoria="0"] .av-p').count()==1,'editar adiciona a bolinha de quem mexeu')
    pg.hover('[data-autoria="0"] .av-p'); pg.wait_for_timeout(200); chk('@' in pg.inner_text('#tip'),'passar o mouse mostra nome e e-mail'); pg.screenshot(path=OUT+'nb_05b_autoria.png'); pg.mouse.move(5,5)
    pg.click('[data-acao="addAcao"]'); pg.locator('.acao-c textarea[data-k="oque"]').last.fill('Pendurar checklist de recebimento na porta da câmara fria'); pg.locator('.acao-c textarea[data-k="medir"]').last.fill('Checklist preenchido todo dia')
    chk(pg.locator('.acao-c >> nth=-1 >> .av-p').count()==1 and 'Escrita' not in pg.inner_text('.acao-c >> nth=-1 >> .autoria'),'ação manual mostra só a bolinha de quem criou')
    pg.screenshot(path=OUT+'nb_05_plano.png',full_page=True)
    IA['falhar']=True; pg.click('[data-acao="ia"]'); pg.wait_for_timeout(1000)
    chk('GEMINI_API_KEY' in pg.inner_text('#iaMsg') and pg.locator('[data-acao="referencia"]').count()==1,'erro da IA é mostrado com alternativa')
    IA['falhar']=False
    pg.click('[data-tab="recado"]'); pg.wait_for_timeout(300)
    pg.click('[data-inicio="0"]'); pg.keyboard.type('A organização da cozinha chamou atenção. Sugerimos começar pela lista de compras semanal.')
    pg.wait_for_timeout(200); chk('Sabor do Gama' in pg.inner_text('#previaRecado'),'prévia do recado atualiza')
    pg.screenshot(path=OUT+'nb_06_recado.png',full_page=True)
    pg.click('[data-tab="revisar"]'); pg.wait_for_timeout(600)
    pg.screenshot(path=OUT+'nb_07_revisar.png',full_page=True)
    with pg.expect_download(timeout=60000) as dl:
        pg.click('#btnPDF')
    d=dl.value; d.save_as(OUT+'relatorio.pdf'); chk(d.suggested_filename=='diagnostico_sabor_do_gama.pdf','PDF baixado')
    pg.wait_for_timeout(2500)
    # listas
    pg.goto(BASE+'/intern/painel.html#/autoavaliacoes'); pg.reload(); pg.wait_for_timeout(1500)
    chk(pg.locator('.tabela td',has_text='Ligada à visita').count()==1,'autoavaliação com ref foi ligada sozinha')
    pg.screenshot(path=OUT+'nb_08_autos.png',full_page=True); pg.set_viewport_size({'width':1920,'height':1000}); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'xl_autos.png'); pg.set_viewport_size({'width':1366,'height':768})
    pg.locator('.tabela [data-acao="ligarAuto"]').first.click(); pg.wait_for_timeout(200)
    pg.click('#fLigar button[value="ok"]'); pg.wait_for_timeout(500)
    pg.goto(BASE+'/intern/painel.html#/restaurantes'); pg.wait_for_timeout(500)
    chk(pg.locator('.tabela td',has_text='Recebida').count()==1 and pg.locator('.tabela td',has_text='Completa').count()==1,'lista mostra Completa e Recebida')
    pg.screenshot(path=OUT+'nb_01_restaurantes.png',full_page=True)
    pg.goto(BASE+'/intern/painel.html#/exportar'); pg.wait_for_timeout(300)
    with pg.expect_download() as dl: pg.click('[data-acao="csv"]')
    csv=open(dl.value.path(),encoding='utf-8-sig').read(); chk(csv.startswith('codigo;') and 'Sabor' not in csv and 'R01' in csv,'CSV anonimizado')
    pg.screenshot(path=OUT+'nb_09_exportar.png',full_page=True); pg.set_viewport_size({'width':1920,'height':1000}); pg.wait_for_timeout(200); pg.screenshot(path=OUT+'xl_exportar.png'); pg.set_viewport_size({'width':1366,'height':768})
    # axe
    pg.add_script_tag(path=L+'axe-core/axe.min.js')
    for h in ['#/restaurantes',f'#/r/{did}/ficha',f'#/r/{did}/visita/3',f'#/r/{did}/resultados',f'#/r/{did}/relatorio/plano',f'#/r/{did}/relatorio/revisar','#/autoavaliacoes']:
        pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(500)
        v=pg.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']}).then(r=>r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes[0].target))")
        v=[x for x in v if not x.startswith('frame-')]
        chk(not v,f'axe {h}: {v}')
    # offline
    OFF['v']=True; ctx.set_offline(True); pg.evaluate(f"location.hash='#/r/{did}/ficha'"); pg.wait_for_timeout(300)
    pg.fill('[data-f="endereco"]','Setor Leste Quadra 13, Gama - DF'); pg.wait_for_timeout(2500)
    chk('Sem internet' in pg.inner_text('#slotOffline'),'aviso sem internet')
    OFF['v']=False; ctx.set_offline(False); pg.wait_for_timeout(2500)
    chk(pg.inner_text('#slotOffline').strip()=='' ,'aviso some quando volta')
    chk(any('Quadra 13' in json.dumps(x.get('dados') or {}) for x in DB),'envia o que ficou pendente')
    # celular
    m=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    st=ctx.storage_state(); 
    mp=m.new_page(); mp.route(re.compile('.*'),rota); mp.goto(BASE+'/intern/painel.html'); mp.wait_for_timeout(500)
    mp.fill('#loginEmail','yasmin.abdon@aluno.unb.br'); mp.fill('#loginSenha','certa'); mp.click('#fLogin button'); mp.wait_for_timeout(1500)
    chk(mp.locator('.lista-cards .lc').count()>=1,'celular: lista em cartões (veio do banco)')
    mp.screenshot(path=OUT+'ce_01_restaurantes.png',full_page=True)
    mp.click('.hamb'); mp.wait_for_timeout(200); chk(not mp.locator('#menuMob').is_hidden(),'celular: menu abre'); mp.screenshot(path=OUT+'ce_00_menu.png'); mp.click('.hamb')
    for nome,h in [('02_ficha',f'#/r/{did}/ficha'),('03_visita',f'#/r/{did}/visita/7'),('04_resultados',f'#/r/{did}/resultados'),('05_plano',f'#/r/{did}/relatorio/plano'),('06_recado',f'#/r/{did}/relatorio/recado'),('07_revisar',f'#/r/{did}/relatorio/revisar'),('08_autos','#/autoavaliacoes'),('09_exportar','#/exportar')]:
        mp.evaluate(f"location.hash='{h}'"); mp.wait_for_timeout(700); mp.screenshot(path=OUT+f'ce_{nome}.png',full_page=(nome!='03_visita'))
    mp.evaluate(f"location.hash='#/r/{did}/resultados'"); mp.wait_for_timeout(400)
    mp.evaluate("document.querySelector('.radar').scrollIntoView({block:'center'})"); mp.wait_for_timeout(400); mp.locator('.radar circle[data-tip]').nth(1).tap(); mp.wait_for_timeout(200); chk(not mp.locator('#tip').is_hidden(),'celular: toque mostra detalhe do gráfico')
    sw=mp.evaluate('document.documentElement.scrollWidth'); chk(sw<=391,f'celular sem rolagem lateral ({sw})')
    b.close()
finally:
    srv.kill()
print('erros JS:',erros[:5])
print([(x['id'],x.get('nome_restaurante'),bool(x.get('dados')),x.get('origem')) for x in DB])
print(f'{sum(res)}/{len(res)} OK')
sys.exit(0 if res and all(res) else 1)
