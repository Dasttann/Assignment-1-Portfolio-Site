require('dotenv').config();const express=require('express');const path=require('path');const cors=require('cors');const connectDB=require('./config/db');
const app=express();app.disable('x-powered-by');if(process.env.CLIENT_ORIGIN)app.use(cors({origin:process.env.CLIENT_ORIGIN}));app.use(express.json({limit:'64kb'}));
app.get('/api/health',(req,res)=>res.json({status:'ok',app:'PortfolioForge',release:'3.0.0'}));
for(const [url,file] of [['contacts','contact'],['projects','project'],['qualifications','qualification'],['users','user'],['auth','auth']])app.use('/api/'+url,require('./routes/'+file+'.routes'));
app.use('/api',(req,res)=>res.status(404).json({message:'API route not found'}));app.use(express.static(path.join(__dirname,'client/dist'),{maxAge:'1h',setHeaders:(res,file)=>{if(file.endsWith('index.html'))res.setHeader('Cache-Control','no-cache')}}));app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'client/dist/index.html')));
app.use((err,req,res,next)=>{const status=err.code===11000?409:err.name==='ValidationError'||err.name==='CastError'?400:err.status||500;res.status(status).json({message:status===500?'Internal server error':err.message});});
connectDB().then(()=>app.listen(process.env.PORT||8080,()=>console.log('PortfolioForge ready'))).catch(e=>{console.error(e.message);process.exit(1)});
