from pathlib import Path
import threading,json,uuid,os,re
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright
app=Path(__file__).resolve().parents[2];base=app/'fixture-artifacts';out=base/'screens';out.mkdir(parents=True,exist_ok=True)
react=Path(os.environ['REACT_FIXTURE_LIB_DIR'])
files={'/':('text/html',b'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>PortfolioForge | local fixture test</title><link rel="stylesheet" href="/styles.css"></head><body><div style="background:#fff1c1;color:#614d16;padding:7px 5vw;font:600 12px Arial">LOCAL UI TEST - React interface with in-memory API fixture - not MongoDB or cloud evidence</div><div id="root"></div><script src="/react.js"></script><script src="/react-dom.js"></script><script type="module" src="/main.js"></script></body></html>'),'/react.js':('text/javascript',(react/'react/umd/react.production.min.js').read_bytes()),'/react-dom.js':('text/javascript',(react/'react-dom/umd/react-dom.production.min.js').read_bytes()),'/styles.css':('text/css',(app/'client/src/styles.css').read_bytes()),'/logo.svg':('image/svg+xml',(app/'client/public/logo.svg').read_bytes()),'/api.js':('text/javascript',(app/'client/src/api.js').read_bytes())}
source=(app/'client/src/main.jsx').read_text().replace("import React from 'react';import {createRoot} from 'react-dom/client';", "const React=window.React; const createRoot=el=>({render:node=>window.ReactDOM.render(node,el)});").replace("import './styles.css';",'')
files['/main.js']=('text/javascript',source.encode()); users=[{'_id':'a1','name':'Portfolio Administrator','email':'admin@example.com','role':'admin','password':'TestPassword123!'}]; tokens={}; rows={'projects':[{'_id':'p1','title':'PortfolioForge','firstname':'Dastan','lastname':'Barzkar','email':'dastan@example.com','description':'A full-stack portfolio built with React, Express and MongoDB.','completion':'2026-12-01'},{'_id':'p2','title':'Campus Lost & Found API','firstname':'Dastan','lastname':'Barzkar','email':'dastan@example.com','description':'REST endpoints and protected record management.'}],'qualifications':[{'_id':'q1','title':'Software Engineering Technician','firstname':'Dastan','lastname':'Barzkar','email':'dastan@example.com','description':'Centennial College coursework in web development and databases.'}],'contacts':[],'users':users}
def safe(u):return {k:v for k,v in u.items() if k!='password'}
class H(BaseHTTPRequestHandler):
 def log_message(self,*a): pass
 def go(self):
  path=self.path.split('?')[0];method=self.command
  if path in files:
   t,b=files[path];self.send_response(200);self.send_header('Content-Type',t);self.end_headers();self.wfile.write(b);return
  def reply(code,data):
   self.send_response(code);self.send_header('Content-Type','application/json');self.end_headers();self.wfile.write(json.dumps(data).encode())
  body=json.loads(self.rfile.read(int(self.headers.get('Content-Length','0'))) or b'{}');u=next((x for x in users if x['_id']==tokens.get(self.headers.get('Authorization','').replace('Bearer ',''))),None);admin=u and u['role']=='admin';p=path.split('/')[2:]
  if len(p)<1:return reply(404,{'message':'Not found'})
  if p[0]=='auth':
   if p[1]=='signout':return reply(200,{'message':'Signed out'})
   if p[1]=='me':return reply(200,safe(u)) if u else reply(401,{'message':'Not authorized'})
   if p[1]=='signup':
    x={**body,'_id':uuid.uuid4().hex,'role':'user'};users.append(x)
   else:
    x=next((x for x in users if x['email']==body.get('email') and x['password']==body.get('password')),None)
    if not x:return reply(401,{'message':'Invalid email or password'})
   t=uuid.uuid4().hex;tokens[t]=x['_id'];return reply(200,{'user':safe(x),'token':t})
  k=p[0];r=rows.get(k);i=p[1] if len(p)>1 else None
  if r is None:return reply(404,{'message':'Not found'})
  if (k=='contacts' and method!='POST' and not admin) or (k=='users' and not u):return reply(403,{'message':'Not authorized'})
  if k=='users' and i and not(admin or u['_id']==i):return reply(403,{'message':'Not authorized'})
  if method=='GET':
   if i:
    x=next((x for x in r if x['_id']==i),None);return reply(200,safe(x)) if x else reply(404,{'message':'Not found'})
   return reply(200,[safe(x) for x in r])
  if not admin and not(k=='contacts' and method=='POST') and not(k=='users' and i and u and i==u['_id']):return reply(403,{'message':'Admin role required'})
  if method=='POST':
   x={**body,'_id':uuid.uuid4().hex};r.append(x);return reply(201,safe(x))
  x=next((x for x in r if x['_id']==i),None)
  if not x:return reply(404,{'message':'Not found'})
  if method=='PUT':x.update(body);return reply(200,safe(x))
  if method=='DELETE':r.remove(x);return reply(200,{'message':'Deleted'})
  return reply(404,{'message':'Not found'})
 do_GET=do_POST=do_PUT=do_DELETE=go
server=ThreadingHTTPServer(('127.0.0.1',8877),H);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);ctx=b.new_context(viewport={'width':1400,'height':950},record_video_dir=str(base/'video'),record_video_size={'width':1400,'height':950});page=ctx.new_page();page.on('pageerror',lambda e:print('PAGE ERROR',e));page.on('dialog',lambda d:d.accept());
 import urllib.request,urllib.error
 def intercept(route):
  req=route.request; url=req.url.replace('http://portfolioforge.test','http://127.0.0.1:8877'); headers={k:v for k,v in req.headers.items() if k.lower() not in ('host','content-length','connection')}; payload=req.post_data.encode() if req.post_data else None
  try: response=urllib.request.urlopen(urllib.request.Request(url,data=payload,headers=headers,method=req.method))
  except urllib.error.HTTPError as e: response=e
  route.fulfill(status=response.status,headers={'content-type':response.headers.get('Content-Type','application/json')},body=response.read())
 # Offline browser fixture; no network navigation.
 def fixture_request(source,path,opts):
  headers={};token=opts.get('token');body=opts.get('body');method=opts.get('method','GET')
  if token:headers['Authorization']='Bearer '+token
  if body is not None:headers['Content-Type']='application/json'
  try: response=urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8877/api'+path,data=json.dumps(body).encode() if body is not None else None,headers=headers,method=method))
  except urllib.error.HTTPError as e: response=e
  return {'status':response.status,'data':json.loads(response.read())}
 page.expose_binding('fixtureRequest',fixture_request)
 page.set_content('<!doctype html><html><head><meta charset="utf-8"><style>'+files['/styles.css'][1].decode()+'</style></head><body><div style="background:#fff1c1;color:#614d16;padding:7px 5vw;font:600 12px Arial">LOCAL UI TEST - React interface with in-memory API fixture - not MongoDB or cloud evidence</div><div id="root"></div></body></html>')
 page.add_script_tag(content=files['/react.js'][1].decode());page.add_script_tag(content=files['/react-dom.js'][1].decode());
 source=source.replace("import {request} from './api.js';", "async function request(path,opts={}){const r=await window.fixtureRequest(path,opts);if(r.status>=400)throw Error(r.data.message);return r.data;}").replace("sessionStorage.","fixtureStorage.").replace("const h=React.createElement;","const fixtureStorage={v:{},getItem(k){return this.v[k]},setItem(k,v){this.v[k]=v},removeItem(k){delete this.v[k]}};const h=React.createElement;").replace("src:'/logo.svg'", "src:'data:image/svg+xml;base64,"+__import__('base64').b64encode(files['/logo.svg'][1]).decode()+"'")
 page.add_script_tag(content=source)

 def button(t,scope=page):scope.get_by_role('button',name=t,exact=True).click()
 def fill(k,v):page.locator('[name='+k+']').fill(v)
 def shot(name):page.wait_for_timeout(250);page.screenshot(path=str(out/(name+'.png')),full_page=True)
 def wait(t):page.get_by_text(t,exact=True).first.wait_for()
 page.get_by_text('PortfolioForge',exact=True).first.wait_for(timeout=7000);page.get_by_text('Campus Lost & Found API',exact=True).wait_for();shot('01_home');button('Sign up');shot('02_signup');fill('name','Test User');fill('email','user@example.com');fill('password','TestPassword123!');button('Create account');wait('Test User · USER');button('Users');shot('03_users');button('My profile');wait('Test User');shot('04_profile');button('Edit');fill('name','Updated Test User');button('Save changes');wait('Record updated successfully');shot('05_profile_update');button('Sign out');button('Sign in');shot('06_signin');fill('email','admin@example.com');fill('password','TestPassword123!');page.locator('form').get_by_role('button',name='Sign in',exact=True).click();wait('Portfolio Administrator · ADMIN');button('Projects');fill('title','Fixture test project');fill('firstname','Test');fill('lastname','Student');fill('email','test@example.com');fill('description','Browser test fixture record');button('Create record');wait('Record created successfully');shot('07_project_create');record=page.locator('article').filter(has_text='Fixture test project');button('Edit',record);fill('title','Fixture updated project');button('Save changes');wait('Record updated successfully');shot('08_project_update');record=page.locator('article').filter(has_text='Fixture updated project');button('Delete',record);wait('Record deleted successfully');shot('09_project_delete');button('Education');wait('Software Engineering Technician');shot('10_education');button('Contact');shot('11_contacts');button('Users');wait('Updated Test User');shot('12_admin_users');print('PASS: signup, user directory, own profile update, signout, admin signin, project create/update/delete, education, contact and admin user views (fixture API).');ctx.close();b.close()
