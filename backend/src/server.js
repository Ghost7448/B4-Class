import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import MySQLStoreFactory from 'express-mysql-session';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import mysql from 'mysql2/promise';
import { GoogleGenAI } from '@google/genai';
import multer from 'multer';
import sharp from 'sharp';
import webpush from 'web-push';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
if (process.env.NODE_ENV === 'production' && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('SESSION_SECRET must be set to at least 32 characters in production');
}
const PORT = Number(process.env.PORT || 3000);

const mysqlUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
const pool = mysqlUrl
  ? mysql.createPool({ uri: mysqlUrl, charset: 'utf8mb4' })
  : mysql.createPool({
      host: process.env.MYSQLHOST,
      port: Number(process.env.MYSQLPORT || 3306),
      user: process.env.MYSQLUSER,
      password: process.env.MYSQLPASSWORD,
      database: process.env.MYSQLDATABASE,
      waitForConnections: true,
      connectionLimit: 10,
      charset: 'utf8mb4'
    });

const frontend = process.env.FRONTEND_URL || '';
const corsOptions = frontend
  ? { origin: frontend, credentials: true }
  : { origin: true, credentials: true };

app.set('trust proxy', 1);
app.use(cors(corsOptions));
app.use(express.json({ limit: '2mb' }));
const assignmentUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const submissionUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const pdfUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 }, fileFilter: (req,file,cb) => cb(null, file.mimetype === 'application/pdf') });
const reportUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024, files: 5 } });

const MySQLStore = MySQLStoreFactory(session);
app.use(session({
  name: 'b4.sid',
  secret: process.env.SESSION_SECRET || 'CHANGE_ME_IN_RAILWAY',
  resave: false,
  saveUninitialized: false,
  store: new MySQLStore({
    clearExpired: true,
    checkExpirationInterval: 900000,
    expiration: 1000 * 60 * 60 * 24 * 30
  }, pool),
  cookie: {
    httpOnly: true,
    sameSite: process.env.FRONTEND_URL ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 * 30
  }
}));

const q = (sql, args = []) => pool.execute(sql, args);

const CLASSROOM_COURSE_ID = String(process.env.GOOGLE_CLASSROOM_COURSE_ID || '869768458551');
const classroomKey = crypto.createHash('sha256').update(String(process.env.CLASSROOM_TOKEN_ENCRYPTION_KEY || process.env.SESSION_SECRET || 'b4-classroom-token-key')).digest();
function encryptClassroomToken(value){
  const iv=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',classroomKey,iv);
  const encrypted=Buffer.concat([cipher.update(String(value),'utf8'),cipher.final()]);
  return [iv.toString('base64'),cipher.getAuthTag().toString('base64'),encrypted.toString('base64')].join('.');
}
function decryptClassroomToken(value){
  const [iv,tag,data]=String(value||'').split('.');
  if(!iv||!tag||!data)throw new Error('Invalid encrypted Classroom token');
  const decipher=crypto.createDecipheriv('aes-256-gcm',classroomKey,Buffer.from(iv,'base64'));
  decipher.setAuthTag(Buffer.from(tag,'base64'));
  return Buffer.concat([decipher.update(Buffer.from(data,'base64')),decipher.final()]).toString('utf8');
}

const VAPID_READY=!!(process.env.VAPID_PUBLIC_KEY&&process.env.VAPID_PRIVATE_KEY&&process.env.VAPID_SUBJECT);
const SENDLIBERTY_READY=!!process.env.SL_API_KEY;
function maskResetEmail(email){
  const s=String(email||'').trim().toLowerCase();
  const [name,domain]=s.split('@');
  if(!name||!domain)return 'your email';
  const shown=name.length<=2?name[0]+'*':name.slice(0,2)+'*'.repeat(Math.max(1,name.length-2));
  return shown+'@'+domain;
}
async function sendPasswordResetEmail({to,displayName,otp}){
  if(!SENDLIBERTY_READY)throw new Error('Password reset email is not configured');
  const safeName=String(displayName||'B4 Class');
  const safeHtmlName=safeName.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const emailOrigin=String(process.env.SENDLIB_ORIGIN||process.env.FRONTEND_URL||process.env.APP_URL||'https://b4-class-production.up.railway.app').trim().replace(/\/$/,'');
  const copyUrl=emailOrigin+'/frontend/copy-code.html#'+encodeURIComponent(String(otp));
  const logoUrl='https://raw.githubusercontent.com/Ghost7448/B4-Class/main/assets/logo.svg';
  const payload={
    to:String(to),
    subject:'B4 Class — Password Reset Code',
    text:'Hello '+safeName+'\\n\\nYour B4 Class password reset code is: '+otp+'\\n\\nCopy code: '+copyUrl+'\\n\\nThis code expires in 10 minutes and can only be used once.\\n\\nIf you did not request this, you can safely ignore this email.',
    html:'<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:28px 16px;background:#f5f3ff;color:#18181b"><div style="padding:30px 26px;border:1px solid #e9d5ff;border-radius:24px;background:#fff;text-align:center"><img src="'+logoUrl+'" width="76" height="76" alt="B4 Class" style="display:block;width:76px;height:76px;object-fit:contain;margin:0 auto 14px;border-radius:18px"><div style="font-size:12px;font-weight:900;letter-spacing:.16em;color:#7c3aed">B4 • TELECOMMUNICATION</div><h2 style="margin:10px 0 8px;font-size:25px">Password Reset</h2><p style="color:#52525b">Hello <b>'+safeHtmlName+'</b>,</p><p style="color:#52525b">Use this verification code to reset your B4 Class password:</p><div style="font-size:34px;letter-spacing:12px;font-weight:900;text-align:center;padding:19px 12px;margin:22px 0 14px;border-radius:16px;background:#f5f3ff;color:#6d28d9;border:1px solid #e9d5ff">'+otp+'</div><a href="'+copyUrl+'" style="display:inline-block;padding:13px 26px;border-radius:12px;background:#6d28d9;color:#fff;text-decoration:none;font-size:14px;font-weight:800">📋 Copy code</a><p style="margin:20px 0 0;color:#71717a;font-size:13px">This code expires in 10 minutes and can only be used once.</p><p style="margin:12px 0 0;color:#a1a1aa;font-size:12px">If you did not request this, you can safely ignore this email.</p><div style="margin-top:24px;padding-top:16px;border-top:1px solid #f1f5f9;color:#a1a1aa;font-size:11px">B4 Class • WE School for Applied Technology</div></div></div>'
  };
  if(process.env.SENDLIB_FROM)payload.from=String(process.env.SENDLIB_FROM);
  const allowedOrigin=String(process.env.SENDLIB_ORIGIN||process.env.FRONTEND_URL||process.env.APP_URL||'https://b4-class-production.up.railway.app').trim().replace(/\/$/,'');
  let originUrl;
  try{originUrl=new URL(allowedOrigin);if(originUrl.protocol!=='https:')throw new Error('HTTPS origin required');}
  catch{throw new Error('Invalid Sendliberty origin. Set SENDLIB_ORIGIN to the public HTTPS website origin.');}
  const response=await fetch('https://sendliberty.com/api/send',{
    method:'POST',
    headers:{
      'Authorization':'Bearer '+String(process.env.SL_API_KEY),
      'Content-Type':'application/json',
      'Origin':originUrl.origin,
      'Referer':originUrl.origin+'/'
    },
    body:JSON.stringify(payload)
  });
  const responseText=await response.text();
  let result={};
  try{result=responseText?JSON.parse(responseText):{};}catch{result={message:responseText};}
  if(!response.ok)throw new Error(result?.message||result?.error?.message||result?.error||'Sendliberty email failed (HTTP '+response.status+')');
}


if(VAPID_READY){
  webpush.setVapidDetails(process.env.VAPID_SUBJECT,process.env.VAPID_PUBLIC_KEY,process.env.VAPID_PRIVATE_KEY);
}

const NOTIFICATION_SETTING_COLUMNS={
  class_chat_message:'class_chat_messages',
  class_chat_reply:'class_chat_reply',
  teacher_chat_message:'teacher_chat_messages',
  teacher_chat_reply:'teacher_chat_reply',
  exam:'exam_notifications',
  exam_submission:'exam_notifications',
  exam_result:'exam_results',
  announcement:'announcement_notifications',
  assignment:'assignment_notifications',
  assignment_submission:'assignment_notifications',
  resource:'resource_notifications',
  system:'system_notifications'
};
function notificationUrl(type,id){
  const n=Number(id)||0;
  if(type==='class_chat_message'||type==='class_chat_reply')return '/?view=chat';
  if(type==='teacher_chat_message'||type==='teacher_chat_reply')return '/?view=teacherChat';
  if(type==='exam'||type==='exam_submission'||type==='exam_result')return n?'/?view=exams&id='+n:'/?view=exams';
  if(type==='announcement')return '/?view=announcements';
  if(type==='resource')return n?'/?view=resources&id='+n:'/?view=resources';
  if(type==='assignment'||type==='assignment_submission')return n?'/?view=assignments&id='+n:'/?view=assignments';
  return '/';
}
async function ensureNotificationSettings(userId){
  const defaults={chat_messages:1,class_chat_messages:1,class_chat_reply:1,teacher_chat_messages:1,teacher_chat_reply:1,exam_notifications:1,exam_results:1,announcement_notifications:1,assignment_notifications:1,resource_notifications:1,system_notifications:1,push_enabled:0};
  if(!userId)return defaults;
  try{
    await q("CREATE TABLE IF NOT EXISTS notification_settings(user_id BIGINT UNSIGNED PRIMARY KEY,chat_messages TINYINT(1) NOT NULL DEFAULT 1,class_chat_messages TINYINT(1) NOT NULL DEFAULT 1,class_chat_reply TINYINT(1) NOT NULL DEFAULT 1,teacher_chat_messages TINYINT(1) NOT NULL DEFAULT 1,teacher_chat_reply TINYINT(1) NOT NULL DEFAULT 1,exam_notifications TINYINT(1) NOT NULL DEFAULT 1,exam_results TINYINT(1) NOT NULL DEFAULT 1,announcement_notifications TINYINT(1) NOT NULL DEFAULT 1,assignment_notifications TINYINT(1) NOT NULL DEFAULT 1,resource_notifications TINYINT(1) NOT NULL DEFAULT 1,system_notifications TINYINT(1) NOT NULL DEFAULT 1,push_enabled TINYINT(1) NOT NULL DEFAULT 0,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    const [chatSettingCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='notification_settings' AND COLUMN_NAME='chat_messages' LIMIT 1");
    if(!chatSettingCol.length) await q("ALTER TABLE notification_settings ADD COLUMN chat_messages TINYINT(1) NOT NULL DEFAULT 1 AFTER teacher_chat_reply");
    await q('INSERT INTO notification_settings(user_id) VALUES(?) ON DUPLICATE KEY UPDATE user_id=user_id',[userId]);
    for(const [name,def] of Object.entries({class_chat_messages:1,teacher_chat_messages:1,exam_results:1,resource_notifications:1})){
      const [col]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='notification_settings' AND COLUMN_NAME=? LIMIT 1",[name]);
      if(!col.length) await q("ALTER TABLE notification_settings ADD COLUMN "+name+" TINYINT(1) NOT NULL DEFAULT "+def);
    }
    const [rows]=await q('SELECT chat_messages,class_chat_messages,class_chat_reply,teacher_chat_messages,teacher_chat_reply,exam_notifications,exam_results,announcement_notifications,assignment_notifications,resource_notifications,system_notifications,push_enabled FROM notification_settings WHERE user_id=? LIMIT 1',[userId]);
    return rows[0]||defaults;
  }catch(e){
    console.error('Notification settings bootstrap failed:',e.message);
    return defaults;
  }
}
async function sendPushToUser(userId,{title='B4 Class — Test Notification',body='If you can see this, device Push Notifications are working ✓',url='/?view=settings',type='system'}={}){
  if(!userId)return {ok:false,code:'NO_USER',message:'No user selected'};
  if(!VAPID_READY)return {ok:false,code:'VAPID_NOT_CONFIGURED',message:'VAPID keys are not configured on the server'};
  const settings=await ensureNotificationSettings(userId);
  if(Number(settings.push_enabled)!==1)return {ok:false,code:'PUSH_DISABLED',message:'Device notifications are disabled for this account'};
  const [subs]=await q('SELECT id,endpoint,p256dh,auth FROM push_subscriptions WHERE user_id=?',[userId]);
  if(!subs.length)return {ok:false,code:'NO_SUBSCRIPTION',message:'No push subscription is registered for this device'};
  const payload=JSON.stringify({title,body,url,type});
  const results=[];
  for(const sub of subs){
    try{
      const response=await webpush.sendNotification({endpoint:sub.endpoint,keys:{p256dh:sub.p256dh,auth:sub.auth}},payload,{TTL:86400,urgency:'high'});
      results.push({id:sub.id,ok:true,statusCode:Number(response?.statusCode||201)});
    }catch(e){
      const status=Number(e.statusCode||0);
      if(status===404||status===410)await q('DELETE FROM push_subscriptions WHERE id=?',[sub.id]);
      results.push({id:sub.id,ok:false,statusCode:status,message:String(e.message||'Push send failed').slice(0,300)});
    }
  }
  const sent=results.filter(x=>x.ok).length;
  if(sent)return {ok:true,code:'PUSH_SENT',message:'Push notification sent to '+sent+' device'+(sent===1?'':'s'),devices:results.length,results};
  return {ok:false,code:'PUSH_SEND_FAILED',message:results[0]?.message||'Push send failed',devices:results.length,results};
}
async function createNotification(userId,{type='system',title,body='',entityId=null,url=null}={}){
  if(!userId||!title)return;
  const settings=await ensureNotificationSettings(userId);
  const settingColumn={
    class_chat_message:'class_chat_messages',class_chat_reply:'class_chat_reply',
    teacher_chat_message:'teacher_chat_messages',teacher_chat_reply:'teacher_chat_reply',
    exam:'exam_notifications',exam_submission:'exam_notifications',exam_result:'exam_results',
    announcement:'announcement_notifications',assignment:'assignment_notifications',assignment_submission:'assignment_notifications',
    resource:'resource_notifications',system:'system_notifications'
  }[type]||'system_notifications';
  if(Number(settings[settingColumn])!==1)return null;
  const targetUrl=url||notificationUrl(type,entityId);
  const cleanTitle=String(title).slice(0,220);
  const cleanBody=String(body||'').slice(0,4000);
  const [r]=await q('INSERT INTO notifications(user_id,type,entity_id,title,body,target_url) VALUES(?,?,?,?,?,?)',[userId,type,entityId||null,cleanTitle,cleanBody,targetUrl]);
  const eventPayload={id:r.insertId,type,entityId:entityId||null,entity_id:entityId||null,title:cleanTitle,body:cleanBody,targetUrl,target_url:targetUrl,read_at:null,created_at:new Date().toISOString()};
  pushUserEvent(userId,'notification',eventPayload);

  // Push delivery is deliberately handled per user. A failed subscription must
  // never prevent the in-app notification from being created for that user.
  if(VAPID_READY){
    try{
      const result=await sendPushToUser(userId,{title:cleanTitle,body:cleanBody,url:targetUrl,type});
      if(!result.ok){
        console.warn('Event push not delivered',{userId,type,code:result.code,message:result.message});
      }
    }catch(e){
      console.error('Event push failed',{userId,type,message:String(e?.message||e)});
    }
  }
  return r.insertId;
}
async function notifyUsers(userIds,options){
  const ids=[...new Set((userIds||[]).map(Number).filter(Boolean))];
  await Promise.all(ids.map(id=>createNotification(id,options).catch(e=>console.error('Notification failed:',e.message))));
}
async function notifyClassExcept(actorUserId,options){
  const [rows]=await q("SELECT id FROM users WHERE status='ACTIVE' AND id<>?",[actorUserId||0]);
  await notifyUsers(rows.map(x=>x.id),options);
}

// Exam/assignment datetime inputs are entered as Egypt local time (UTC+03:00).
// MySQL DATETIME has no timezone, so parse exam values explicitly instead of
// relying on Node's environment timezone (which is commonly UTC on Railway).
function cairoOffsetMs(epochMs=Date.now()) {
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(epochMs));
  const get=t=>Number(parts.find(x=>x.type===t)?.value||0);
  const asUtc=Date.UTC(get('year'),get('month')-1,get('day'),get('hour'),get('minute'),get('second'));
  return asUtc-epochMs;
}
function cairoDate(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date) return new Date(value.getTime());
  const s = String(value).trim().replace(' ', 'T');
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!m) return new Date(value);
  const localAsUtc=Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3]),Number(m[4]),Number(m[5]),Number(m[6]||0));
  const offset=cairoOffsetMs(localAsUtc);
  return new Date(localAsUtc-offset);
}
function cairoEpoch(value) {
  const d=cairoDate(value);
  const ms=d?.getTime();
  return Number.isFinite(ms)?ms:null;
}
function cairoNow() {
  const now=new Date();
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const get=t=>parts.find(x=>x.type===t)?.value||'00';
  return {epoch_ms:now.getTime(),time_zone:'Africa/Cairo',utc_offset_minutes:Math.round(cairoOffsetMs(now.getTime())/60000),local_iso:get('year')+'-'+get('month')+'-'+get('day')+'T'+get('hour')+':'+get('minute')+':'+get('second')};
}


const chatStreams = new Set();
const teacherChatStreams = new Set();
const globalStreams = new Set();

function pushChatEvent(event, payload) {
  const packet = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of chatStreams) { try { client.res.write(packet); } catch { chatStreams.delete(client); } }
}

let chatReceiptSchemaReady=null;
async function ensureChatReceiptSchema(){
  if(!chatReceiptSchemaReady)chatReceiptSchemaReady=q("CREATE TABLE IF NOT EXISTS b4_chat_receipts(chat_type VARCHAR(16) NOT NULL,message_id BIGINT UNSIGNED NOT NULL,user_id BIGINT UNSIGNED NOT NULL,delivered_at DATETIME NULL,read_at DATETIME NULL,PRIMARY KEY(chat_type,message_id,user_id),INDEX idx_b4_chat_receipt_user(chat_type,user_id,read_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4").catch(e=>{chatReceiptSchemaReady=null;throw e;});
  return chatReceiptSchemaReady;
}
async function chatReceiptRecipients(type,senderId){
  const sql=type==='teacher'
    ? "SELECT id FROM users WHERE status='ACTIVE' AND id<>? AND (role='TEACHER' OR is_super_admin=1)"
    : "SELECT id FROM users WHERE status='ACTIVE' AND role='STUDENT' AND id<>?";
  const [rows]=await q(sql,[senderId]);
  return rows.map(x=>Number(x.id)).filter(Boolean);
}
async function seedChatReceipts(type,messageId,senderId){
  await ensureChatReceiptSchema();
  const ids=await chatReceiptRecipients(type,senderId);
  if(ids.length){
    const values=ids.map(()=>"(?,?,?)").join(",");
    const args=ids.flatMap(id=>[type,messageId,id]);
    await q("INSERT IGNORE INTO b4_chat_receipts(chat_type,message_id,user_id) VALUES "+values,args);
  }
}
async function attachChatReceiptStats(type,messages){
  if(!messages?.length)return messages||[];
  await ensureChatReceiptSchema();
  const ids=messages.map(m=>Number(m.id)).filter(Number.isSafeInteger);
  if(!ids.length)return messages;
  const marks=ids.map(()=>"?").join(",");
  const [rows]=await q("SELECT message_id,COUNT(*) receipt_total,SUM(delivered_at IS NOT NULL) receipt_delivered,SUM(read_at IS NOT NULL) receipt_read FROM b4_chat_receipts WHERE chat_type=? AND message_id IN ("+marks+") GROUP BY message_id",[type,...ids]);
  const stats=new Map(rows.map(r=>[Number(r.message_id),r]));
  return messages.map(m=>{const r=stats.get(Number(m.id));return {...m,receipt_total:Number(r?.receipt_total||0),receipt_delivered:Number(r?.receipt_delivered||0),receipt_read:Number(r?.receipt_read||0)};});
}

function pushTeacherChatEvent(event, payload) {
  const packet = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of teacherChatStreams) { try { client.res.write(packet); } catch { teacherChatStreams.delete(client); } }
}
function pushGlobalEvent(event='data', payload={}) {
  const packet = `event: ${event}\ndata: ${JSON.stringify({ ...payload, at: Date.now() })}\n\n`;
  for (const client of globalStreams) {
    try { client.res.write(packet); }
    catch { globalStreams.delete(client); }
  }
}

function pushUserEvent(userId,event='data',payload={}) {
  const target=Number(userId);
  if(!target)return;
  const packet=`event: ${event}\ndata: ${JSON.stringify({ ...payload, at: Date.now() })}\n\n`;
  for(const client of globalStreams){
    if(Number(client.userId)!==target)continue;
    try{client.res.write(packet);}catch{globalStreams.delete(client);}
  }
}
setInterval(() => {
  for (const client of chatStreams) { try { client.res.write(': ping\n\n'); } catch { chatStreams.delete(client); } }
  for (const client of teacherChatStreams) { try { client.res.write(': ping\n\n'); } catch { teacherChatStreams.delete(client); } }
  for (const client of globalStreams) { try { client.res.write(': ping\n\n'); } catch { globalStreams.delete(client); } }
}, 25000);

async function audit(req, action, entityType = null, entityId = null, details = null) {
  try { await q('INSERT INTO activity_logs(actor_user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)',[req.session?.userId||null,action,entityType,entityId,details==null?null:(typeof details==='string'?details:JSON.stringify(details))]); }
  catch(e){ console.error('Audit log failed:',e.message); }
}
async function assertTeacherOwner(req, table, id) {
  const [actor]=await q('SELECT role FROM users WHERE id=? LIMIT 1',[req.session.userId]);
  if(actor[0]?.role!=='TEACHER') return;
  const [rows]=await q(`SELECT created_by FROM ${table} WHERE id=? LIMIT 1`,[id]);
  if(!rows[0]||Number(rows[0].created_by)!==Number(req.session.userId)) throw Object.assign(new Error('Teachers can only manage their own content'),{statusCode:403});
}

const PERMISSION_DEFS = [
  ['MANAGE_ADMINS','Manage admins'],
  ['MANAGE_ACCOUNTS','Manage accounts'],
  ['MANAGE_KEYS','Manage activation keys'],
  ['MANAGE_TEACHERS','Manage teachers'],
  ['MANAGE_STUDENTS','Manage students'],
  ['MANAGE_ROLES','Manage roles'],
  ['MANAGE_PERMISSIONS','Manage permissions'],
  ['VIEW_ADMIN_CENTER','View Admin Center'],
  ['MANAGE_SUBJECTS','Manage subjects'],
  ['MANAGE_SCHEDULE','Manage schedule'],
  ['MANAGE_ASSIGNMENTS','Manage assignments'],
  ['MANAGE_RESOURCES','Manage resources'],
  ['MANAGE_EXAMS','Manage exams'],
  ['MANAGE_ATTENDANCE','Manage attendance'],
  ['MANAGE_ANNOUNCEMENTS','Manage announcements'],
  ['MANAGE_CHAT','Moderate chat'],
  ['VIEW_LOGS','View security/activity logs'],
  ['USE_AI','Use B4 AI'],
  ['VIEW_CLASS','View class'],
  ['MANAGE_BADGES','Manage badges'],
  ['MANAGE_DEVELOPERS','Manage developers'],
  ['MANAGE_REPORTS','Manage Bug Reports'],
  ['MANAGE_TEACHER_CHAT','Teacher chat'],
  ['MANAGE_ANALYTICS','View attendance analytics'],
  ['MANAGE_SITE','Manage Site'],
  ['ADMINISTRATOR','Administrator']
];

async function ensurePermissionSchema() {
  await q("CREATE TABLE IF NOT EXISTS password_reset_tokens (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL,email VARCHAR(255) NOT NULL,otp_hash VARCHAR(255) NOT NULL,expires_at DATETIME NOT NULL,attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,max_attempts SMALLINT UNSIGNED NOT NULL DEFAULT 5,verified_at DATETIME NULL,reset_token_hash CHAR(64) NULL,reset_token_expires_at DATETIME NULL,used_at DATETIME NULL,created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,INDEX idx_password_reset_email_created(email,created_at),INDEX idx_password_reset_user(user_id,used_at),INDEX idx_password_reset_reset_hash(reset_token_hash),CONSTRAINT fk_password_reset_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_visitors (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,session_key CHAR(64) NOT NULL UNIQUE,user_id BIGINT UNSIGNED NULL,ip_address VARCHAR(64) NULL,user_agent TEXT NULL,browser VARCHAR(120) NULL,operating_system VARCHAR(120) NULL,device_type VARCHAR(80) NULL,device_info VARCHAR(255) NULL,screen_resolution VARCHAR(40) NULL,language VARCHAR(80) NULL,timezone VARCHAR(100) NULL,referrer TEXT NULL,cookies_enabled TINYINT(1) NOT NULL DEFAULT 0,platform VARCHAR(120) NULL,hardware_concurrency SMALLINT UNSIGNED NULL,device_memory DECIMAL(5,2) NULL,touch_points SMALLINT UNSIGNED NULL,first_seen DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,last_seen DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,INDEX idx_visitors_last_seen(last_seen),INDEX idx_visitors_user(user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_announcement_comments(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,announcement_ref VARCHAR(100) NOT NULL,user_id BIGINT UNSIGNED NOT NULL,body TEXT NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_announcement_comments_ref(announcement_ref),FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_classroom_connection(id TINYINT UNSIGNED PRIMARY KEY,course_id VARCHAR(80) NOT NULL,account_email VARCHAR(255) NULL,refresh_token_enc TEXT NOT NULL,last_synced_at DATETIME NULL,last_error VARCHAR(500) NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_classroom_announcements(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,google_announcement_id VARCHAR(180) NOT NULL UNIQUE,title VARCHAR(220) NOT NULL,body MEDIUMTEXT NULL,created_at DATETIME NULL,updated_at DATETIME NULL,created_by_email VARCHAR(255) NULL,course_id VARCHAR(80) NOT NULL,source_url VARCHAR(500) NULL,synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,INDEX idx_classroom_course_created(course_id,created_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [creatorNameColumn]=await q("SHOW COLUMNS FROM b4_classroom_announcements LIKE 'creator_name'");
  if(!creatorNameColumn.length)await q("ALTER TABLE b4_classroom_announcements ADD COLUMN creator_name VARCHAR(255) NULL");
  const [creatorPhotoColumn]=await q("SHOW COLUMNS FROM b4_classroom_announcements LIKE 'creator_photo_url'");
  if(!creatorPhotoColumn.length)await q("ALTER TABLE b4_classroom_announcements ADD COLUMN creator_photo_url VARCHAR(1000) NULL");
  const [creatorPhotoHashColumn]=await q("SHOW COLUMNS FROM b4_classroom_announcements LIKE 'creator_photo_source_hash'");
  if(!creatorPhotoHashColumn.length)await q("ALTER TABLE b4_classroom_announcements ADD COLUMN creator_photo_source_hash CHAR(64) NULL");
  await q("CREATE TABLE IF NOT EXISTS b4_classroom_attachments(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,announcement_id BIGINT UNSIGNED NOT NULL,attachment_key VARCHAR(500) NOT NULL UNIQUE,drive_file_id VARCHAR(180) NULL,title VARCHAR(255) NOT NULL,original_name VARCHAR(255) NULL,mime_type VARCHAR(160) NOT NULL DEFAULT 'application/octet-stream',size_bytes BIGINT UNSIGNED NOT NULL DEFAULT 0,data LONGBLOB NULL,external_url VARCHAR(1000) NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_classroom_attachment_announcement(announcement_id),FOREIGN KEY(announcement_id) REFERENCES b4_classroom_announcements(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_account_link_tokens(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL,token_hash CHAR(64) NOT NULL UNIQUE,expires_at DATETIME NOT NULL,used_at DATETIME NULL,created_by BIGINT UNSIGNED NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,FOREIGN KEY(created_by) REFERENCES users(id) ON DELETE CASCADE,INDEX idx_account_link_expiry(expires_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS exam_security_events(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,attempt_id BIGINT UNSIGNED NOT NULL,exam_id BIGINT UNSIGNED NOT NULL,user_id BIGINT UNSIGNED NOT NULL,event_type VARCHAR(40) NOT NULL,source VARCHAR(60) NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_exam_security_attempt(attempt_id,event_type,created_at),INDEX idx_exam_security_exam(exam_id,created_at),FOREIGN KEY(attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE,FOREIGN KEY(exam_id) REFERENCES exams(id) ON DELETE CASCADE,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_exam_drafts(user_id BIGINT UNSIGNED PRIMARY KEY,draft_json LONGTEXT NOT NULL,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_bug_reports(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NULL,reporter_name VARCHAR(120) NOT NULL,reporter_role VARCHAR(20) NOT NULL,description TEXT NOT NULL,status ENUM('OPEN','IN_PROGRESS','RESOLVED') NOT NULL DEFAULT 'OPEN',resolved_by BIGINT UNSIGNED NULL,resolved_at DATETIME NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,INDEX idx_bug_reports_status(status),INDEX idx_bug_reports_created(created_at),FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL,FOREIGN KEY(resolved_by) REFERENCES users(id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_bug_report_files(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,report_id BIGINT UNSIGNED NOT NULL,filename VARCHAR(255) NOT NULL,mime_type VARCHAR(120) NOT NULL,data LONGBLOB NOT NULL,size_bytes BIGINT UNSIGNED NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(report_id) REFERENCES b4_bug_reports(id) ON DELETE CASCADE,INDEX idx_bug_report_files_report(report_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS profile_images(entity_type VARCHAR(20) NOT NULL,entity_id BIGINT UNSIGNED NOT NULL,mime_type VARCHAR(120) NOT NULL,data MEDIUMBLOB NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(entity_type,entity_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS chat_typing(user_id BIGINT UNSIGNED PRIMARY KEY,typing TINYINT(1) NOT NULL DEFAULT 0,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS notification_settings(user_id BIGINT UNSIGNED PRIMARY KEY,class_chat_messages TINYINT(1) NOT NULL DEFAULT 1,class_chat_reply TINYINT(1) NOT NULL DEFAULT 1,teacher_chat_messages TINYINT(1) NOT NULL DEFAULT 1,teacher_chat_reply TINYINT(1) NOT NULL DEFAULT 1,exam_notifications TINYINT(1) NOT NULL DEFAULT 1,exam_results TINYINT(1) NOT NULL DEFAULT 1,announcement_notifications TINYINT(1) NOT NULL DEFAULT 1,assignment_notifications TINYINT(1) NOT NULL DEFAULT 1,resource_notifications TINYINT(1) NOT NULL DEFAULT 1,system_notifications TINYINT(1) NOT NULL DEFAULT 1,push_enabled TINYINT(1) NOT NULL DEFAULT 0,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS push_subscriptions(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL,endpoint TEXT NOT NULL,endpoint_hash CHAR(64) NOT NULL UNIQUE,p256dh TEXT NOT NULL,auth TEXT NOT NULL,expiration_time BIGINT NULL,device_name VARCHAR(180) NULL,browser_name VARCHAR(80) NULL,os_name VARCHAR(80) NULL,device_type VARCHAR(40) NULL,platform VARCHAR(120) NULL,language VARCHAR(40) NULL,timezone VARCHAR(100) NULL,screen_resolution VARCHAR(40) NULL,user_agent VARCHAR(500) NULL,permission_status VARCHAR(20) NOT NULL DEFAULT 'granted',created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,INDEX idx_push_user(user_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const pushMetaColumns=[['device_name','VARCHAR(180) NULL'],['browser_name','VARCHAR(80) NULL'],['os_name','VARCHAR(80) NULL'],['device_type','VARCHAR(40) NULL'],['platform','VARCHAR(120) NULL'],['language','VARCHAR(40) NULL'],['timezone','VARCHAR(100) NULL'],['screen_resolution','VARCHAR(40) NULL'],['user_agent','VARCHAR(500) NULL'],['permission_status',"VARCHAR(20) NOT NULL DEFAULT 'granted'"]];
  for(const [column,definition] of pushMetaColumns){const [exists]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='push_subscriptions' AND COLUMN_NAME=? LIMIT 1",[column]);if(!exists.length)await q('ALTER TABLE push_subscriptions ADD COLUMN '+column+' '+definition);}
  await q("CREATE TABLE IF NOT EXISTS notifications(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NULL,title VARCHAR(220) NOT NULL,body TEXT,read_at DATETIME NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [examAttemptStatusCol]=await q("SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_attempts' AND COLUMN_NAME='status' LIMIT 1");
  if(examAttemptStatusCol[0] && !String(examAttemptStatusCol[0].COLUMN_TYPE||'').includes("'LOCKED'")){
    await q("ALTER TABLE exam_attempts MODIFY COLUMN status ENUM('STARTED','SUBMITTED','REVIEWED','LOCKED') NOT NULL DEFAULT 'STARTED'");
  }
  const [examQuestionTypeCol]=await q("SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_questions' AND COLUMN_NAME='question_type' LIMIT 1");
  if(examQuestionTypeCol[0] && !String(examQuestionTypeCol[0].COLUMN_TYPE||'').includes("'LONG'")){
    await q("ALTER TABLE exam_questions MODIFY COLUMN question_type ENUM('MCQ','TRUE_FALSE','SHORT','LONG') NOT NULL DEFAULT 'MCQ'");
  }
  const [examTeacherAnswerCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_answers' AND COLUMN_NAME='teacher_correct_answer' LIMIT 1");
  if(!examTeacherAnswerCol.length) await q("ALTER TABLE exam_answers ADD COLUMN teacher_correct_answer TEXT NULL AFTER answer_text");
  const [examLockReasonCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_attempts' AND COLUMN_NAME='lock_reason' LIMIT 1");
  if(!examLockReasonCol.length) await q("ALTER TABLE exam_attempts ADD COLUMN lock_reason VARCHAR(60) NULL AFTER status");
  const [examPausedRemainingCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_attempts' AND COLUMN_NAME='paused_remaining_ms' LIMIT 1");
  if(!examPausedRemainingCol.length) await q("ALTER TABLE exam_attempts ADD COLUMN paused_remaining_ms BIGINT UNSIGNED NULL AFTER lock_reason");
  const [examImageCols]=await q("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exam_answers' AND COLUMN_NAME IN ('image_data','image_mime_type','image_size_bytes')");
  const examImageNames=new Set(examImageCols.map(x=>x.COLUMN_NAME));
  if(!examImageNames.has('image_data')) await q("ALTER TABLE exam_answers ADD COLUMN image_data LONGBLOB NULL");
  if(!examImageNames.has('image_mime_type')) await q("ALTER TABLE exam_answers ADD COLUMN image_mime_type VARCHAR(40) NULL");
  if(!examImageNames.has('image_size_bytes')) await q("ALTER TABLE exam_answers ADD COLUMN image_size_bytes INT UNSIGNED NULL");

  for(const [name,definition] of Object.entries({type:"VARCHAR(50) NOT NULL DEFAULT 'system'",entity_id:'BIGINT UNSIGNED NULL',target_url:'VARCHAR(500) NULL'})){
    const [col]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='notifications' AND COLUMN_NAME=? LIMIT 1",[name]);
    if(!col.length)await q("ALTER TABLE notifications ADD COLUMN "+name+" "+definition);
  }

  // MySQL does not support ADD COLUMN IF NOT EXISTS on all supported 8.x builds.
  // Check INFORMATION_SCHEMA first so bootstrap is safe and idempotent.
  // Keep the resources enum compatible with older Railway databases that were created before NOTE resources existed.
  const [resourceTypeCol] = await q("SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='resources' AND COLUMN_NAME='resource_type' LIMIT 1");
  if (resourceTypeCol[0] && !String(resourceTypeCol[0].COLUMN_TYPE || '').includes("'NOTE'")) {
    await q("ALTER TABLE resources MODIFY COLUMN resource_type ENUM('LINK','FILE','VIDEO','NOTE') NOT NULL DEFAULT 'LINK'");
  }

  const [studentAvatarCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='students' AND COLUMN_NAME='avatar_url' LIMIT 1");
  if (!studentAvatarCol.length) await q("ALTER TABLE students ADD COLUMN avatar_url VARCHAR(500) NULL");

  const [teacherAvatarCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='teachers' AND COLUMN_NAME='avatar_url' LIMIT 1");
  if (!teacherAvatarCol.length) await q("ALTER TABLE teachers ADD COLUMN avatar_url VARCHAR(500) NULL");

  const [sessionVersionCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='session_version' LIMIT 1");
  if (!sessionVersionCol.length) await q("ALTER TABLE users ADD COLUMN session_version INT NOT NULL DEFAULT 1");
  const [superFlagCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='users' AND COLUMN_NAME='is_super_admin' LIMIT 1");
  if (!superFlagCol.length) await q("ALTER TABLE users ADD COLUMN is_super_admin TINYINT(1) NOT NULL DEFAULT 0 AFTER role");
  await q("UPDATE users SET is_super_admin=1, role='STUDENT' WHERE role='SUPER_ADMIN'");
  await q("UPDATE users SET role='STUDENT' WHERE role='ADMIN'");
  try {
    await q("DELETE FROM role_permissions WHERE role IN ('ADMIN','SUPER_ADMIN')");
    await q("ALTER TABLE role_permissions MODIFY role ENUM('STUDENT','TEACHER') NOT NULL");
  } catch(e) { /* Existing installations may already have the reduced enum. */ }
  try {
    await q("ALTER TABLE users MODIFY role ENUM('STUDENT','TEACHER') NOT NULL DEFAULT 'STUDENT'");
  } catch(e) { /* Existing installations can keep the legacy enum until their next schema migration. */ }
  await q("CREATE TABLE IF NOT EXISTS b4_badges(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120) NOT NULL,description VARCHAR(500) NULL,icon_mime VARCHAR(120) NULL,icon_data MEDIUMBLOB NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_user_badges(user_id BIGINT UNSIGNED NOT NULL,badge_id BIGINT UNSIGNED NOT NULL,assigned_by BIGINT UNSIGNED NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(user_id,badge_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_developers(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,name VARCHAR(120) NOT NULL,title VARCHAR(120) NULL,link_url VARCHAR(500) NULL,image_mime VARCHAR(120) NULL,image_data MEDIUMBLOB NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [devTitleCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_developers' AND COLUMN_NAME='title' LIMIT 1");
  if (!devTitleCol.length) await q("ALTER TABLE b4_developers ADD COLUMN title VARCHAR(120) NULL AFTER name");
  const [devLinkCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_developers' AND COLUMN_NAME='link_url' LIMIT 1");
  if (!devLinkCol.length) await q("ALTER TABLE b4_developers ADD COLUMN link_url VARCHAR(500) NULL AFTER title");
  const [devTitle2Col] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_developers' AND COLUMN_NAME='title2' LIMIT 1");
  if (!devTitle2Col.length) await q("ALTER TABLE b4_developers ADD COLUMN title2 VARCHAR(120) NULL AFTER title");
  await q("CREATE TABLE IF NOT EXISTS b4_teacher_messages(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL,body TEXT NOT NULL,reply_to_id BIGINT UNSIGNED NULL,deleted_at DATETIME NULL,deleted_by BIGINT UNSIGNED NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,edited_at DATETIME NULL,INDEX idx_teacher_chat(created_at)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [tmReply] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_teacher_messages' AND COLUMN_NAME='reply_to_id' LIMIT 1"); if(!tmReply.length) await q("ALTER TABLE b4_teacher_messages ADD COLUMN reply_to_id BIGINT UNSIGNED NULL AFTER body");
  const [tmDeleted] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_teacher_messages' AND COLUMN_NAME='deleted_at' LIMIT 1"); if(!tmDeleted.length) await q("ALTER TABLE b4_teacher_messages ADD COLUMN deleted_at DATETIME NULL AFTER reply_to_id");
  const [tmDeletedBy] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_teacher_messages' AND COLUMN_NAME='deleted_by' LIMIT 1"); if(!tmDeletedBy.length) await q("ALTER TABLE b4_teacher_messages ADD COLUMN deleted_by BIGINT UNSIGNED NULL AFTER deleted_at");
  const [tmEdited] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_teacher_messages' AND COLUMN_NAME='edited_at' LIMIT 1"); if(!tmEdited.length) await q("ALTER TABLE b4_teacher_messages ADD COLUMN edited_at DATETIME NULL AFTER created_at");
  await q("CREATE TABLE IF NOT EXISTS b4_teacher_message_edits(id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,message_id BIGINT UNSIGNED NOT NULL,editor_user_id BIGINT UNSIGNED NULL,old_body TEXT NOT NULL,new_body TEXT NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_teacher_message_edits(message_id)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("CREATE TABLE IF NOT EXISTS b4_teacher_typing(user_id BIGINT UNSIGNED PRIMARY KEY,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
await q('CREATE TABLE IF NOT EXISTS resource_files( id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, resource_id BIGINT UNSIGNED NOT NULL, filename VARCHAR(255) NOT NULL, mime_type VARCHAR(120) NOT NULL DEFAULT \'application/pdf\', data MEDIUMBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(resource_id) REFERENCES resources(id) ON DELETE CASCADE, INDEX idx_resource_files_resource(resource_id) ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  await q('CREATE TABLE IF NOT EXISTS assignment_files( id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, assignment_id BIGINT UNSIGNED NOT NULL, filename VARCHAR(255) NOT NULL, mime_type VARCHAR(120) NOT NULL, data LONGBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(assignment_id) REFERENCES assignments(id) ON DELETE CASCADE, UNIQUE KEY uq_assignment_file(assignment_id) ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  const [assignmentTimerCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='assignments' AND COLUMN_NAME='timer_started_at' LIMIT 1");
  if (!assignmentTimerCol.length) await q("ALTER TABLE assignments ADD COLUMN timer_started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER due_at");
  const [examTimerCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exams' AND COLUMN_NAME='timer_started_at' LIMIT 1");
  if (!examTimerCol.length) await q("ALTER TABLE exams ADD COLUMN timer_started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER ends_at");
  const [assignmentStartMsCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='assignments' AND COLUMN_NAME='timer_started_ms' LIMIT 1");
  if (!assignmentStartMsCol.length) await q("ALTER TABLE assignments ADD COLUMN timer_started_ms BIGINT UNSIGNED NULL AFTER timer_started_at");
  const [assignmentDueMsCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='assignments' AND COLUMN_NAME='due_at_ms' LIMIT 1");
  if (!assignmentDueMsCol.length) await q("ALTER TABLE assignments ADD COLUMN due_at_ms BIGINT UNSIGNED NULL AFTER timer_started_ms");
  const [examStartMsCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exams' AND COLUMN_NAME='timer_started_ms' LIMIT 1");
  if (!examStartMsCol.length) await q("ALTER TABLE exams ADD COLUMN timer_started_ms BIGINT UNSIGNED NULL AFTER timer_started_at");
  const [examEndMsCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='exams' AND COLUMN_NAME='ends_at_ms' LIMIT 1");
  if (!examEndMsCol.length) await q("ALTER TABLE exams ADD COLUMN ends_at_ms BIGINT UNSIGNED NULL AFTER timer_started_ms");
  // Backfill legacy rows once. created_at is a TIMESTAMP, so UNIX_TIMESTAMP gives its real UTC epoch.
  const [legacyAssignments] = await q("SELECT id,UNIX_TIMESTAMP(created_at)*1000 created_ms,due_at FROM assignments WHERE timer_started_ms IS NULL OR due_at_ms IS NULL");
  for (const row of legacyAssignments) {
    const startMs=Number(row.created_ms)||Date.now();
    const dueMs=cairoEpoch(row.due_at);
    await q("UPDATE assignments SET timer_started_ms=COALESCE(timer_started_ms,?),due_at_ms=COALESCE(due_at_ms,?) WHERE id=?",[startMs,dueMs,row.id]);
  }
  const [legacyExams] = await q("SELECT id,UNIX_TIMESTAMP(created_at)*1000 created_ms,ends_at FROM exams WHERE timer_started_ms IS NULL OR ends_at_ms IS NULL");
  for (const row of legacyExams) {
    const startMs=Number(row.created_ms)||Date.now();
    const endMs=cairoEpoch(row.ends_at);
    await q("UPDATE exams SET timer_started_ms=COALESCE(timer_started_ms,?),ends_at_ms=COALESCE(ends_at_ms,?) WHERE id=?",[startMs,endMs,row.id]);
  }
  await q('CREATE TABLE IF NOT EXISTS assignment_submission_files( id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, submission_id BIGINT UNSIGNED NOT NULL, filename VARCHAR(255) NOT NULL, mime_type VARCHAR(120) NOT NULL, data LONGBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY(submission_id) REFERENCES assignment_submissions(id) ON DELETE CASCADE, UNIQUE KEY uq_submission_file(submission_id) ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  const [assignmentFileType] = await q("SELECT DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='assignment_files' AND COLUMN_NAME='data' LIMIT 1");
  if(assignmentFileType[0] && String(assignmentFileType[0].DATA_TYPE).toLowerCase()==='mediumblob') await q("ALTER TABLE assignment_files MODIFY data LONGBLOB NOT NULL");
  const [activationKeyValueCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='activation_keys' AND COLUMN_NAME='key_value' LIMIT 1");
  if (!activationKeyValueCol.length) await q("ALTER TABLE activation_keys ADD COLUMN key_value VARCHAR(80) NULL AFTER key_preview");
  const [developerLinkCol] = await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_developers' AND COLUMN_NAME='link_url' LIMIT 1");
  if (!developerLinkCol.length) await q("ALTER TABLE b4_developers ADD COLUMN link_url VARCHAR(500) NULL AFTER name");
  await q("CREATE TABLE IF NOT EXISTS site_settings(id TINYINT UNSIGNED PRIMARY KEY,is_locked TINYINT(1) NOT NULL DEFAULT 0,lock_message TEXT NULL,updated_by BIGINT UNSIGNED NULL,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,FOREIGN KEY(updated_by) REFERENCES users(id) ON DELETE SET NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  await q("INSERT IGNORE INTO site_settings(id,is_locked,lock_message) VALUES(1,0,'')");
  await q('CREATE TABLE IF NOT EXISTS user_permissions( user_id BIGINT UNSIGNED NOT NULL, permission_id INT UNSIGNED NOT NULL, granted_by BIGINT UNSIGNED NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,permission_id), FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(permission_id) REFERENCES permissions(id) ON DELETE CASCADE, FOREIGN KEY(granted_by) REFERENCES users(id) ON DELETE SET NULL ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
  for (const [code,label] of PERMISSION_DEFS) await q('INSERT IGNORE INTO permissions(code,label) VALUES(?,?)',[code,label]);

  const teacherPerms=['VIEW_CLASS','MANAGE_ASSIGNMENTS','MANAGE_RESOURCES','MANAGE_EXAMS','MANAGE_ANNOUNCEMENTS','MANAGE_SUBJECTS','MANAGE_TEACHER_CHAT','USE_AI'];
  for(const code of teacherPerms) await q("INSERT IGNORE INTO role_permissions(role,permission_id) SELECT 'TEACHER',id FROM permissions WHERE code=?",[code]);

  for(const code of ['VIEW_CLASS','USE_AI']) await q("INSERT IGNORE INTO role_permissions(role,permission_id) SELECT 'STUDENT',id FROM permissions WHERE code=?",[code]);
  const [googlePictureCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='linked_accounts' AND COLUMN_NAME='google_picture_url' LIMIT 1");
  if(!googlePictureCol.length)await q("ALTER TABLE linked_accounts ADD COLUMN google_picture_url VARCHAR(1000) NULL AFTER provider_email");
  const [creatorEmailCol]=await q("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='b4_classroom_announcements' AND COLUMN_NAME='creator_google_email' LIMIT 1");
  if(!creatorEmailCol.length)await q("ALTER TABLE b4_classroom_announcements ADD COLUMN creator_google_email VARCHAR(255) NULL AFTER creator_name");
}

async function getPermissionCodes(userId) {
  const [users] = await q('SELECT role,status,is_super_admin FROM users WHERE id=? LIMIT 1',[userId]);
  const user = users[0];
  if (!user || user.status !== 'ACTIVE') return [];
  const [adminFlag] = await q("SELECT 1 FROM user_permissions up JOIN permissions p ON p.id=up.permission_id WHERE up.user_id=? AND p.code='ADMINISTRATOR' LIMIT 1",[userId]);
  if (Number(user.is_super_admin)===1 || adminFlag[0]) {
    const [all] = await q('SELECT code FROM permissions ORDER BY code');
    return all.map(x=>x.code);
  }
  const [rows] = await q('SELECT DISTINCT p.code FROM permissions p LEFT JOIN role_permissions rp ON rp.permission_id=p.id AND rp.role=? LEFT JOIN user_permissions up ON up.permission_id=p.id AND up.user_id=? WHERE rp.permission_id IS NOT NULL OR up.permission_id IS NOT NULL ORDER BY p.code',[user.role,userId]);
  return rows.map(x=>x.code);
}

const requireAuth = async (req,res,next) => { if(!req.session.userId) return res.status(401).json({error:'Login required'}); try { const [r]=await q('SELECT session_version,status FROM users WHERE id=? LIMIT 1',[req.session.userId]); if(!r[0]||r[0].status!=='ACTIVE'||Number(r[0].session_version)!==Number(req.session.sessionVersion||0)){req.session.destroy(()=>{});return res.status(401).json({error:'Session expired. Please log in again'});} next(); } catch(e){res.status(500).json({error:'Authentication check failed'});} };
const requireSuperAdmin = async (req,res,next) => {
  if(!req.session.userId)return res.status(401).json({error:'Login required'});
  try{
    const [rows]=await q("SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1",[req.session.userId]);
    if(!rows[0]||rows[0].status!=='ACTIVE')return res.status(401).json({error:'Account is not active'});
    if(Number(rows[0].is_super_admin)!==1)return res.status(403).json({error:'Super Admin access required'});
    next();
  }catch(error){console.error('Super Admin authorization failed:',error.message);return res.status(500).json({error:'Authorization check failed'});}
};
const requirePermission = permission => async (req,res,next) => {
  if (!req.session.userId) return res.status(401).json({error:'Login required'});
  const [sv]=await q('SELECT session_version,status FROM users WHERE id=? LIMIT 1',[req.session.userId]); if(!sv[0]||sv[0].status!=='ACTIVE'||Number(sv[0].session_version)!==Number(req.session.sessionVersion||0)){req.session.destroy(()=>{});return res.status(401).json({error:'Session expired. Please log in again'});}
  try {
    const permissions=await getPermissionCodes(req.session.userId);
    if(!permissions.includes(permission)) return res.status(403).json({error:'Permission denied',permission});
    req.permissions=permissions; next();
  } catch(e) { console.error('Permission check failed:',e.message); res.status(500).json({error:'Permission check failed'}); }
};
app.post('/api/visitors/track',async(req,res)=>{
  try{
    // Persist a lightweight anonymous session cookie so repeat page loads
    // update the same visitor record instead of creating a new row each time.
    req.session.visitorSession=true;
    const sessionKey=crypto.createHash('sha256').update(String(req.sessionID||'anonymous')).digest('hex');
    const body=req.body||{};
    const clip=(v,n)=>String(v??'').trim().slice(0,n)||null;
    const ua=clip(req.get('user-agent'),2000);
    const browser=clip(body.browser,120),os=clip(body.operatingSystem,120);
    const deviceType=clip(body.deviceType,80),deviceInfo=clip(body.deviceInfo,255);
    const screen=clip(body.screenResolution,40),language=clip(body.language,80),timezone=clip(body.timezone,100);
    const referrer=clip(body.referrer,1000),platform=clip(body.platform,120);
    const cores=Number(body.hardwareConcurrency),memory=Number(body.deviceMemory),touch=Number(body.touchPoints);
    const ip=clip(req.ip||req.socket?.remoteAddress,64);
    await q(`INSERT INTO b4_visitors(session_key,user_id,ip_address,user_agent,browser,operating_system,device_type,device_info,screen_resolution,language,timezone,referrer,cookies_enabled,platform,hardware_concurrency,device_memory,touch_points,first_seen,last_seen)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NOW(),NOW())
      ON DUPLICATE KEY UPDATE user_id=COALESCE(VALUES(user_id),user_id),ip_address=VALUES(ip_address),user_agent=VALUES(user_agent),browser=VALUES(browser),operating_system=VALUES(operating_system),device_type=VALUES(device_type),device_info=VALUES(device_info),screen_resolution=VALUES(screen_resolution),language=VALUES(language),timezone=VALUES(timezone),referrer=VALUES(referrer),cookies_enabled=VALUES(cookies_enabled),platform=VALUES(platform),hardware_concurrency=VALUES(hardware_concurrency),device_memory=VALUES(device_memory),touch_points=VALUES(touch_points),last_seen=NOW()`,
      [sessionKey,req.session.userId||null,ip,ua,browser,os,deviceType,deviceInfo,screen,language,timezone,referrer,body.cookiesEnabled?1:0,platform,Number.isFinite(cores)&&cores>0?Math.min(cores,1024):null,Number.isFinite(memory)&&memory>0?Math.min(memory,1024):null,Number.isFinite(touch)&&touch>=0?Math.min(touch,1024):null]);
    res.json({ok:true});
  }catch(e){console.error('Visitor tracking failed:',e.message);res.status(500).json({error:'Could not record visit'});}
});
const requireAnyPermission = permissions => async (req,res,next) => {
  if (!req.session.userId) return res.status(401).json({error:'Login required'});
  const [sv]=await q('SELECT session_version,status FROM users WHERE id=? LIMIT 1',[req.session.userId]); if(!sv[0]||sv[0].status!=='ACTIVE'||Number(sv[0].session_version)!==Number(req.session.sessionVersion||0)){req.session.destroy(()=>{});return res.status(401).json({error:'Session expired. Please log in again'});}
  try {
    const granted=await getPermissionCodes(req.session.userId);
    if(!permissions.some(p=>granted.includes(p))) return res.status(403).json({error:'Permission denied'});
    req.permissions=granted; next();
  } catch(e) { console.error('Permission check failed:',e.message); res.status(500).json({error:'Permission check failed'}); }
};

async function userById(id) {
  const [r] = await q(
    `SELECT id,display_name,official_name,role,is_super_admin,status,student_id,teacher_id,avatar_url
     FROM users WHERE id=? LIMIT 1`,
    [id]
  );
  if(!r[0]) return null;
  const [badges]=await q(`SELECT b.id,b.name,b.description,IF(b.icon_data IS NULL,NULL,CONCAT('/api/badges/',b.id,'/icon')) icon_url
    FROM b4_user_badges ub JOIN b4_badges b ON b.id=ub.badge_id
    WHERE ub.user_id=? ORDER BY ub.created_at ASC`,[id]);
  return {...r[0],badges,permissions:await getPermissionCodes(id)};
}


const SITE_LOCK_EXEMPT = new Set(['/api/auth/login','/api/auth/logout','/api/auth/activate','/api/auth/password-reset/request','/api/auth/password-reset/verify','/api/auth/password-reset/complete','/api/auth/google/login','/api/auth/google/callback','/api/site/status','/api/public/super-admin','/api/health']);
const siteAsset = p => p==='/sw.js' || p==='/manifest.webmanifest' || p.startsWith('/assets/') || p.startsWith('/frontend/') || /\.(?:js|css|map|svg|png|jpg|jpeg|webp|ico|woff2?|ttf)$/i.test(p);
function lockedSiteHtml(message='This site is temporarily unavailable.') {
  const safe=String(message||'This site is temporarily unavailable.').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#7c3aed"><title>B4 • Site Locked</title><script>try{if(localStorage.getItem("b4Theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}</script><style>:root{color-scheme:light;--bg:#f7f7fb;--card:#ffffffed;--text:#18181b;--muted:#71717a;--border:#00000012;--glow:#7c3aed22;--footer:#a1a1aa}html.dark{color-scheme:dark;--bg:#090b10;--card:#11141be8;--text:#f5f5f5;--muted:#a1a1aa;--border:#ffffff14;--glow:#7c3aed22;--footer:#71717a}*{box-sizing:border-box}html,body{width:100%;min-height:100%;margin:0}body{min-height:100svh;display:grid;place-items:center;padding:max(20px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:radial-gradient(circle at 50% 0,var(--glow),transparent 48%),var(--bg);color:var(--text);font-family:Inter,Cairo,Arial,sans-serif;transition:background .25s ease,color .25s ease;overflow-x:hidden}.lock{width:min(620px,100%);padding:36px 34px;border:1px solid var(--border);border-radius:28px;background:var(--card);box-shadow:0 25px 80px #0002;text-align:center;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.icon{width:76px;height:76px;margin:0 auto 20px;display:grid;place-items:center;border-radius:24px;background:#dc26261a;color:#dc2626;border:1px solid #dc262633;font-size:38px}.eyebrow{color:#a855f7;font-size:11px;font-weight:900;letter-spacing:.16em}.lock h1{margin:8px 0 12px;font-size:34px;line-height:1.15}.lock p{margin:0;color:var(--muted);line-height:1.8;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}.footer{margin-top:22px;color:var(--footer);font-size:11px;line-height:1.6}@media(max-width:600px){body{padding:16px}.lock{width:100%;padding:28px 20px;border-radius:22px}.icon{width:64px;height:64px;margin-bottom:16px;border-radius:20px;font-size:31px}.eyebrow{font-size:9px;letter-spacing:.12em}.lock h1{font-size:27px;margin:7px 0 10px}.lock p{font-size:14px;line-height:1.75}.footer{font-size:10px;margin-top:18px}}@media(max-width:360px){body{padding:12px}.lock{padding:24px 16px;border-radius:20px}.icon{width:58px;height:58px;font-size:28px}.lock h1{font-size:24px}.lock p{font-size:13px}.footer{font-size:9px}}@media(prefers-reduced-motion:reduce){body{transition:none}}</style></head><body><main class="lock"><div class="icon">🔒</div><div class="eyebrow">B4 • TELECOMMUNICATION</div><h1>Site Locked</h1><p>'+safe+'</p><div class="footer">The site will be available again when the administrator opens it.</div></main><script>(function(){var checking=false;async function check(){if(checking)return;checking=true;try{var r=await fetch("/api/site/status?_="+Date.now(),{credentials:"include",cache:"no-store",headers:{"Cache-Control":"no-cache"}});if(!r.ok)return;var d=await r.json();if(!d.locked){location.replace("/");}}catch(e){}finally{checking=false;}}check();setInterval(check,2000);})();</script></body></html>';
}
const siteLockGuard=async(req,res,next)=>{
  const p=String(req.path||req.url||'').split('?')[0];
  if(SITE_LOCK_EXEMPT.has(p)||siteAsset(p))return next();
  try{
    const [rows]=await q('SELECT is_locked,lock_message FROM site_settings WHERE id=1 LIMIT 1');
    if(!rows[0]||Number(rows[0].is_locked)!==1)return next();
    if(req.session?.userId){
      const [u]=await q('SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1',[req.session.userId]);
      if(u[0]&&u[0].status==='ACTIVE'&&Number(u[0].is_super_admin)===1)return next();
    }
    if(p.startsWith('/api/'))return res.status(503).json({error:'Site is currently locked',siteLocked:true,message:rows[0].lock_message||''});
    return res.status(503).send(lockedSiteHtml(rows[0].lock_message));
  }catch(e){console.error('Site lock check failed:',e.message);return next();}
};
app.get('/api/site/status', async(req,res)=>{
  try{
    const [rows]=await q('SELECT is_locked,lock_message FROM site_settings WHERE id=1 LIMIT 1');
    const site=rows[0]||{is_locked:0,lock_message:''};
    res.set('Cache-Control','no-store, no-cache, must-revalidate, proxy-revalidate');
    res.json({
      locked:Number(site.is_locked)===1,
      message:site.lock_message||'',
      isSuperAdmin:!!(req.session?.userId && await (async()=>{
        const [u]=await q('SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1',[req.session.userId]);
        return u[0]&&u[0].status==='ACTIVE'&&Number(u[0].is_super_admin)===1;
      })())
    });
  }catch(e){
    console.error('Site status check failed:',e.message);
    res.status(500).json({locked:false,message:''});
  }
});

app.use(siteLockGuard);

// Push a single lightweight "data changed" event after successful write requests.
// The browser then syncs the current bootstrap silently instead of reloading the page.
app.use((req,res,next)=>{
  const method=String(req.method||'GET').toUpperCase();
  const path=String(req.path||req.url||'');
  const isWrite=['POST','PUT','PATCH','DELETE'].includes(method);
  const ignored=
    path.startsWith('/api/notifications/') ||
    path==='/api/notifications/settings' ||
    path==='/api/chat/typing' ||
    path==='/api/teacher-chat/typing' ||
    path==='/api/profile/live';
  if(isWrite&&!ignored){
    res.on('finish',()=>{
      if(res.statusCode>=200&&res.statusCode<400)pushGlobalEvent('data-changed',{path,method});
    });
  }
  next();
});

app.get('/api/live/stream',requireAuth,async(req,res)=>{
  res.status(200).set({
    'Content-Type':'text/event-stream; charset=utf-8',
    'Cache-Control':'no-cache, no-transform',
    'Connection':'keep-alive',
    'X-Accel-Buffering':'no'
  });
  res.flushHeaders?.();
  const client={res,userId:req.session.userId};
  globalStreams.add(client);
  const heartbeat=setInterval(()=>{
    try{res.write(': heartbeat\\n\\n')}catch{}
  },20000);
  res.write('event: ready\\ndata: {"ok":true}\\n\\n');
  req.on('close',()=>{
    clearInterval(heartbeat);
    globalStreams.delete(client);
  });
});
app.get('/api/health', async (req, res) => {
  try {
    await q('SELECT 1');
    res.json({ ok: true, service: 'B4 backend', database: true });
  } catch (e) {
    console.error('Database health check failed:', e.message);
    res.status(500).json({ ok: false, database: false, error: 'Database connection failed' });
  }
});

async function getBootstrap(req) {
  const [students] = await q(`
    SELECT s.id,s.student_code,s.official_name,u.id user_id,
           COALESCE(u.display_name,s.display_name) display_name,COALESCE(u.avatar_url,s.avatar_url) avatar_url
    FROM students s
    LEFT JOIN users u ON u.student_id=s.id AND u.status='ACTIVE'
    WHERE s.class_name='B4'
    ORDER BY s.display_name
  `);
  const [teachers] = await q(`SELECT t.id,t.teacher_code,t.official_name,u.id user_id,COALESCE(u.display_name,t.display_name) display_name,COALESCE(u.avatar_url,t.avatar_url) avatar_url FROM teachers t LEFT JOIN users u ON u.teacher_id=t.id AND u.status='ACTIVE' WHERE t.class_name='B4' ORDER BY t.display_name`);
  const [subjects] = await q(`SELECT id,name,teacher_name,progress FROM subjects WHERE class_name='B4' ORDER BY name`);
  const [assignments] = await q(`
    SELECT a.id,a.title,a.description,a.status,a.subject_id,DATE_FORMAT(a.due_at,'%Y-%m-%d %H:%i:%s') due_at,a.created_by,DATE_FORMAT(a.created_at,'%Y-%m-%d %H:%i:%s') created_at,a.timer_started_ms,a.due_at_ms,s.name subject_name,af.id attachment_id,af.filename attachment_name,af.mime_type attachment_mime
    FROM assignments a LEFT JOIN subjects s ON s.id=a.subject_id LEFT JOIN assignment_files af ON af.assignment_id=a.id
    WHERE a.class_name='B4' ORDER BY a.due_at IS NULL,a.due_at
  `);
  const [manualAnnouncements] = await q(`
    SELECT a.id,a.title,a.body,a.category,a.created_at,a.created_by,
           'B4' AS source,
           COALESCE(NULLIF(u.display_name,''),NULLIF(u.official_name,''),'B4 User') AS creator_name,
           CASE WHEN pi.entity_id IS NOT NULL THEN CONCAT('/api/profile-images/user/',u.id)
                ELSE u.avatar_url END AS creator_photo_url
    FROM announcements a
    LEFT JOIN users u ON u.id=a.created_by
    LEFT JOIN profile_images pi ON pi.entity_type='user' AND pi.entity_id=u.id
    WHERE a.class_name='B4' ORDER BY a.created_at DESC LIMIT 20
  `);
  const [classroomAnnouncements] = await q(`
    SELECT a.id AS classroom_id,-a.id AS id,a.title,a.body,'Google Classroom' AS category,a.created_at,NULL AS created_by,
           'GOOGLE_CLASSROOM' AS source,a.source_url,a.creator_name,
           COALESCE(CASE WHEN pi.entity_id IS NOT NULL THEN CONCAT('/api/classroom/creator-photo/',a.id) END,NULLIF(a.creator_photo_url,''),NULLIF(la.google_picture_url,'')) AS creator_photo_url
    FROM b4_classroom_announcements a
    LEFT JOIN profile_images pi ON pi.entity_type='classroom' AND pi.entity_id=a.id
    LEFT JOIN linked_accounts la ON la.provider='GOOGLE' AND (la.provider_user_id=a.created_by_email OR LOWER(la.provider_email)=LOWER(a.creator_google_email))
    WHERE a.course_id=? ORDER BY a.created_at DESC LIMIT 10
  `,[CLASSROOM_COURSE_ID]);
  if(classroomAnnouncements.length){
    const ids=classroomAnnouncements.map(a=>Number(a.classroom_id));
    const marks=ids.map(()=>'?').join(',');
    const [files]=await q(`SELECT id,announcement_id,title,original_name,mime_type,size_bytes,external_url FROM b4_classroom_attachments WHERE announcement_id IN (${marks}) ORDER BY id`,ids);
    const grouped=new Map();
    for(const file of files){const key=Number(file.announcement_id);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push({...file,url:file.external_url||('/api/classroom/files/'+file.id),is_image:String(file.mime_type||'').startsWith('image/')});}
    for(const announcement of classroomAnnouncements)announcement.attachments=grouped.get(Number(announcement.classroom_id))||[];
  }
  const announcements=[...manualAnnouncements.map(a=>({...a,source:'B4'})),...classroomAnnouncements]
    .sort((a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0)).slice(0,30);
  if(req.session.userId && announcements.length){
    const refs=announcements.map(a=>(Number(a.id)<0?'CLASSROOM:':'B4:')+Math.abs(Number(a.id)));
    const marks=refs.map(()=>'?').join(',');
    const [comments]=await q(`SELECT c.id,c.announcement_ref,c.body,c.created_at,c.user_id,COALESCE(u.display_name,u.official_name,'B4 User') author_name FROM b4_announcement_comments c JOIN users u ON u.id=c.user_id WHERE c.announcement_ref IN (${marks}) ORDER BY c.created_at ASC`,refs);
    const grouped=new Map(); for(const c of comments){if(!grouped.has(c.announcement_ref))grouped.set(c.announcement_ref,[]);grouped.get(c.announcement_ref).push(c)}
    for(const a of announcements)a.comments=grouped.get((Number(a.id)<0?'CLASSROOM:':'B4:')+Math.abs(Number(a.id)))||[];
  }
  const [schedule] = await q(`SELECT day_name,p1,p2,p3,p4,p5,p6,p7,p8 FROM schedule WHERE class_name='B4' ORDER BY day_order`);
  const [resources] = await q(`
    SELECT r.id,r.title,r.description,r.url,r.created_by,
           COALESCE(r.file_url,CASE WHEN rf.id IS NOT NULL THEN CONCAT('/api/resources/files/',rf.id) END) file_url,
           rf.filename,r.resource_type,r.subject_id,s.name subject_name
    FROM resources r LEFT JOIN subjects s ON s.id=r.subject_id
    LEFT JOIN resource_files rf ON rf.resource_id=r.id
    WHERE r.class_name='B4' ORDER BY r.created_at DESC LIMIT 100
  `);
  const [exams] = await q(`
    SELECT e.id,e.title,e.description,e.subject_id,e.created_by,DATE_FORMAT(e.created_at,'%Y-%m-%d %H:%i:%s') created_at,e.timer_started_ms,e.ends_at_ms,s.name subject_name,DATE_FORMAT(e.starts_at,'%Y-%m-%d %H:%i:%s') starts_at,DATE_FORMAT(e.ends_at,'%Y-%m-%d %H:%i:%s') ends_at,e.duration_minutes,
           ea.status attempt_status,ea.score attempt_score,ea.submitted_at attempt_submitted_at
    FROM exams e LEFT JOIN subjects s ON s.id=e.subject_id
    LEFT JOIN exam_attempts ea ON ea.exam_id=e.id AND ea.user_id=?
    WHERE e.class_name='B4' ORDER BY e.starts_at IS NULL,e.starts_at
  `,[req.session.userId ?? null]);
  const nowMs = Date.now();
  for (const assignment of assignments) {
    assignment.assignment_start_ms = Number(assignment.timer_started_ms) || cairoEpoch(assignment.timer_started_at || assignment.created_at);
    assignment.assignment_due_ms = Number(assignment.due_at_ms) || cairoEpoch(assignment.due_at);
  }
  for (const exam of exams) {
    const startMs = Number(exam.timer_started_ms) || cairoEpoch(exam.timer_started_at || exam.created_at);
    const endMs = Number(exam.ends_at_ms) || cairoEpoch(exam.ends_at);
    exam.exam_start_ms = startMs;
    exam.start_ms = startMs;
    exam.end_ms = endMs;
    exam.status = endMs !== null && nowMs >= endMs ? 'CLOSED' : 'OPEN';
  }
  let messages=[],notifications=[];
  if(req.session.userId) {
    const [submissions]=await q(`SELECT s.assignment_id,s.id submission_id,s.submitted_at,s.status,s.score,sf.id submission_file_id,sf.filename submission_name FROM assignment_submissions s LEFT JOIN assignment_submission_files sf ON sf.submission_id=s.id WHERE s.user_id=?`,[req.session.userId]);
    const byAssignment=new Map(submissions.map(x=>[Number(x.assignment_id),x]));
    for(const a of assignments){const sub=byAssignment.get(Number(a.id));if(sub)Object.assign(a,sub);}
  }
  [messages]=await q(`
    SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,
           COALESCE(u.display_name,'Deleted user') display_name,u.avatar_url,
           rm.body reply_body,ru.display_name reply_display_name
    FROM chat_messages m LEFT JOIN users u ON u.id=m.user_id
    LEFT JOIN chat_messages rm ON rm.id=m.reply_to_id
    LEFT JOIN users ru ON ru.id=rm.user_id
    WHERE m.deleted_at IS NULL ORDER BY m.created_at DESC LIMIT 100
  `);
  messages.reverse();
  const [allUserBadges]=await q(`SELECT ub.user_id,b.id,b.name,b.description,IF(b.icon_data IS NULL,NULL,CONCAT('/api/badges/',b.id,'/icon')) icon_url
    FROM b4_user_badges ub JOIN b4_badges b ON b.id=ub.badge_id
    ORDER BY ub.created_at ASC`);
  const badgeMap=new Map();
  for(const b of allUserBadges){
    const uid=Number(b.user_id);
    if(!badgeMap.has(uid))badgeMap.set(uid,[]);
    badgeMap.get(uid).push({id:b.id,name:b.name,description:b.description,icon_url:b.icon_url});
  }
  for(const person of [...students,...teachers,...messages]){
    const uid=Number(person.user_id);
    if(uid)person.badges=badgeMap.get(uid)||[];
  }
  if(req.session.userId) {
    [notifications]=await q(`
      SELECT id,type,entity_id,title,body,target_url,read_at,created_at FROM notifications
      WHERE user_id=? OR user_id IS NULL ORDER BY created_at DESC LIMIT 30
    `,[req.session.userId]);
  }
  if(!req.session.userId) return {students,teachers,subjects,schedule,assignments:[],announcements:[],resources:[],exams:[],messages:[],notifications:[]};
  return {server_now_ms:Date.now(),students,teachers,subjects,schedule,assignments,announcements,resources,exams,messages,notifications};
}

app.get('/api/notifications/settings',requireAuth,async(req,res)=>{
  const settings=await ensureNotificationSettings(req.session.userId);
  res.json({settings,vapidPublicKey:VAPID_READY?process.env.VAPID_PUBLIC_KEY:null});
});
app.patch('/api/notifications/settings',requireAuth,async(req,res)=>{
  try{
    const current=await ensureNotificationSettings(req.session.userId);
    const allowed=['chat_messages','class_chat_messages','class_chat_reply','teacher_chat_messages','teacher_chat_reply','exam_notifications','exam_results','announcement_notifications','assignment_notifications','resource_notifications','system_notifications','push_enabled'];
    const next={}; for(const key of allowed)next[key]=req.body?.[key]===undefined?Number(current[key])?1:0:(req.body[key]?1:0);
    await q('UPDATE notification_settings SET chat_messages=?,class_chat_messages=?,class_chat_reply=?,teacher_chat_messages=?,teacher_chat_reply=?,exam_notifications=?,exam_results=?,announcement_notifications=?,assignment_notifications=?,resource_notifications=?,system_notifications=?,push_enabled=? WHERE user_id=?',[next.chat_messages,next.class_chat_messages,next.class_chat_reply,next.teacher_chat_messages,next.teacher_chat_reply,next.exam_notifications,next.exam_results,next.announcement_notifications,next.assignment_notifications,next.resource_notifications,next.system_notifications,next.push_enabled,req.session.userId]);
    res.json({settings:await ensureNotificationSettings(req.session.userId),vapidPublicKey:VAPID_READY?process.env.VAPID_PUBLIC_KEY:null});
  }catch(e){res.status(500).json({error:'Could not save notification settings'})}
});
app.post('/api/notifications/push/subscribe',requireAuth,async(req,res)=>{
  if(!VAPID_READY)return res.status(503).json({error:'Push notifications are not configured on the server'});
  const sub=req.body||{},endpoint=String(sub.endpoint||'').trim(),p256dh=String(sub.keys?.p256dh||'').trim(),auth=String(sub.keys?.auth||'').trim();
  if(!endpoint||!p256dh||!auth)return res.status(400).json({error:'Invalid push subscription'});
  const hash=crypto.createHash('sha256').update(endpoint).digest('hex'),meta=sub.deviceInfo||{},cleanMeta=(v,max)=>String(v||'').trim().slice(0,max)||null;
  const deviceMeta={deviceName:cleanMeta(meta.deviceName,180),browserName:cleanMeta(meta.browserName,80),osName:cleanMeta(meta.osName,80),deviceType:cleanMeta(meta.deviceType,40),platform:cleanMeta(meta.platform,120),language:cleanMeta(meta.language,40),timezone:cleanMeta(meta.timezone,100),screenResolution:cleanMeta(meta.screenResolution,40),userAgent:cleanMeta(req.get('user-agent'),500)};
  await q('INSERT INTO push_subscriptions(user_id,endpoint,endpoint_hash,p256dh,auth,expiration_time,device_name,browser_name,os_name,device_type,platform,language,timezone,screen_resolution,user_agent,permission_status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE user_id=VALUES(user_id),p256dh=VALUES(p256dh),auth=VALUES(auth),expiration_time=VALUES(expiration_time),device_name=VALUES(device_name),browser_name=VALUES(browser_name),os_name=VALUES(os_name),device_type=VALUES(device_type),platform=VALUES(platform),language=VALUES(language),timezone=VALUES(timezone),screen_resolution=VALUES(screen_resolution),user_agent=VALUES(user_agent),permission_status=VALUES(permission_status),updated_at=CURRENT_TIMESTAMP',[req.session.userId,endpoint,hash,p256dh,auth,sub.expirationTime?Number(sub.expirationTime):null,deviceMeta.deviceName,deviceMeta.browserName,deviceMeta.osName,deviceMeta.deviceType,deviceMeta.platform,deviceMeta.language,deviceMeta.timezone,deviceMeta.screenResolution,deviceMeta.userAgent,'granted']);
  await q('UPDATE notification_settings SET push_enabled=1 WHERE user_id=?',[req.session.userId]);
  res.json({ok:true});
});
app.post('/api/notifications/test',requireAuth,async(req,res)=>{
  try{
    const id=await createNotification(req.session.userId,{
      type:'system',
      title:'B4 Class — Test Notification',
      body:'This is a test notification inside the B4 Class website.',
      url:'/?view=settings'
    });
    if(!id)return res.status(400).json({ok:false,error:'System notifications are disabled in your notification settings'});
    const [rows]=await q('SELECT id,type,entity_id,title,body,target_url,read_at,created_at FROM notifications WHERE id=? AND user_id=? LIMIT 1',[id,req.session.userId]);
    res.json({ok:true,notification:rows[0]||null});
  }catch(e){
    console.error('In-app notification test failed:',e);
    res.status(500).json({ok:false,error:'Could not create in-app test notification'});
  }
});
app.post('/api/notifications/push/test',requireAuth,async(req,res)=>{
  try{
    const result=await sendPushToUser(req.session.userId);
    const status=result.ok?200:(['NO_SUBSCRIPTION','PUSH_DISABLED','VAPID_NOT_CONFIGURED'].includes(result.code)?400:500);
    res.status(status).json(result);
  }catch(e){
    console.error('Push test failed:',e);
    res.status(500).json({ok:false,code:'TEST_ERROR',message:String(e.message||'Push test failed').slice(0,300)});
  }
});
app.post('/api/notifications/push/unsubscribe',requireAuth,async(req,res)=>{
  const endpoint=String(req.body?.endpoint||'').trim();
  if(endpoint)await q('DELETE FROM push_subscriptions WHERE user_id=? AND endpoint_hash=?',[req.session.userId,crypto.createHash('sha256').update(endpoint).digest('hex')]);
  else await q('DELETE FROM push_subscriptions WHERE user_id=?',[req.session.userId]);
  await q('UPDATE notification_settings SET push_enabled=0 WHERE user_id=?',[req.session.userId]);
  res.json({ok:true});
});
app.post('/api/notifications/:id/read',requireAuth,async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid notification'});await q('UPDATE notifications SET read_at=COALESCE(read_at,NOW()) WHERE id=? AND user_id=?',[id,req.session.userId]);res.json({ok:true})});
app.post('/api/notifications/read-all',requireAuth,async(req,res)=>{await q('UPDATE notifications SET read_at=COALESCE(read_at,NOW()) WHERE user_id=?',[req.session.userId]);res.json({ok:true})});
app.delete('/api/notifications/read',requireAuth,async(req,res)=>{await q('DELETE FROM notifications WHERE user_id=? AND read_at IS NOT NULL',[req.session.userId]);res.json({ok:true})});
app.delete('/api/notifications/:id',requireAuth,async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid notification'});await q('DELETE FROM notifications WHERE id=? AND user_id=?',[id,req.session.userId]);res.json({ok:true})});

app.get('/api/time',(req,res)=>res.json(cairoNow()));
app.get('/api/classroom/files/:id',requireAuth,async(req,res)=>{
  try{
    const id=Number(req.params.id);
    if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid attachment'});
    const [rows]=await q('SELECT title,mime_type,data FROM b4_classroom_attachments WHERE id=? LIMIT 1',[id]);
    if(!rows[0]||!rows[0].data)return res.status(404).json({error:'Attachment not found'});
    res.setHeader('Content-Type',rows[0].mime_type||'application/octet-stream');
    res.setHeader('Content-Disposition',"inline; filename*=UTF-8''"+encodeURIComponent(rows[0].title||'attachment'));
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Cache-Control','private, max-age=3600');
    res.send(rows[0].data);
  }catch(e){console.error('Classroom attachment read failed:',e.message);res.status(500).json({error:'Could not open attachment'});}
});

app.get('/api/public/super-admin', async (req,res)=>{
  try {
    const [rows]=await q("SELECT id,COALESCE(NULLIF(display_name,''),NULLIF(official_name,'')) display_name FROM users WHERE is_super_admin=1 AND status='ACTIVE' ORDER BY id ASC LIMIT 1");
    res.setHeader('Cache-Control','no-store, max-age=0');
    res.json({user:rows[0]||null});
  } catch(e) {
    console.error('Public Super Admin lookup failed:',e.message);
    res.status(500).json({error:'Could not load public account badge'});
  }
});

app.get('/api/bootstrap', async (req, res) => {
  try {
    res.json(await getBootstrap(req));
  } catch (e) {
    console.error('Bootstrap failed:', e);
    res.status(500).json({ error: 'Could not load class data', detail: process.env.NODE_ENV === 'production' ? undefined : e.message });
  }
});

app.get('/api/students', async (req,res)=>{
  try {
    const [students]=await q(`SELECT s.id,s.student_code,s.official_name,COALESCE(u.display_name,s.display_name) display_name,u.avatar_url
      FROM students s LEFT JOIN users u ON u.student_id=s.id AND u.status='ACTIVE'
      WHERE s.class_name='B4' ORDER BY s.display_name`);
    res.json({students});
  } catch(e) {
    console.error('Students API failed:',e);
    res.status(500).json({error:'Could not load students',detail:process.env.NODE_ENV==='production'?undefined:e.message});
  }
});
app.get('/api/search',requireAuth,async(req,res)=>{
  try{
    const term=String(req.query.q||'').trim().slice(0,80);
    const tokens=[...new Set(term.toLocaleLowerCase().split(/\s+/).filter(Boolean))].slice(0,6);
    if(!tokens.length||term.length<2)return res.json({results:[]});
    const match=(fields)=>{
      const sql=tokens.map(()=>`(${fields.map(field=>`LOWER(COALESCE(${field},'')) LIKE ?`).join(' OR ')})`).join(' AND ');
      const params=tokens.flatMap(token=>fields.map(()=>'%'+token+'%'));
      return {sql,params};
    };
    const studentMatch=match(['u.display_name','s.display_name','s.official_name','s.student_code']);
    const teacherMatch=match(['u.display_name','t.display_name','t.official_name','t.teacher_code']);
    const subjectMatch=match(['name','teacher_name']);
    const assignmentMatch=match(['title','description']);
    const announcementMatch=match(['title','body']);
    const resourceMatch=match(['title','description']);
    const examMatch=match(['title','description']);
    const [students,teachers,subjects,assignments,announcements,resources,exams]=await Promise.all([
      q(`SELECT s.id,COALESCE(NULLIF(u.display_name,''),NULLIF(s.display_name,''),s.official_name) title,s.official_name,COALESCE(u.display_name,s.display_name) account_display_name,s.student_code code FROM students s LEFT JOIN users u ON u.student_id=s.id AND u.status='ACTIVE' WHERE s.class_name='B4' AND (${studentMatch.sql}) ORDER BY CASE WHEN LOWER(COALESCE(u.display_name,s.display_name,'')) LIKE ? THEN 0 ELSE 1 END,account_display_name LIMIT 30`,[...studentMatch.params,'%'+tokens[0]+'%']),
      q(`SELECT t.id,COALESCE(NULLIF(u.display_name,''),NULLIF(t.display_name,''),t.official_name) title,t.official_name,COALESCE(u.display_name,t.display_name) account_display_name,t.teacher_code code FROM teachers t LEFT JOIN users u ON u.teacher_id=t.id AND u.status='ACTIVE' WHERE t.class_name='B4' AND (${teacherMatch.sql}) ORDER BY CASE WHEN LOWER(COALESCE(u.display_name,t.display_name,'')) LIKE ? THEN 0 ELSE 1 END,account_display_name LIMIT 30`,[...teacherMatch.params,'%'+tokens[0]+'%']),
      q(`SELECT id,name title,teacher_name subtitle FROM subjects WHERE class_name='B4' AND (${subjectMatch.sql}) ORDER BY name LIMIT 12`,subjectMatch.params),
      q(`SELECT a.id,a.title,a.description,s.name subtitle FROM assignments a LEFT JOIN subjects s ON s.id=a.subject_id WHERE a.class_name='B4' AND (${assignmentMatch.sql}) ORDER BY a.created_at DESC LIMIT 12`,assignmentMatch.params),
      q(`SELECT id,title,body subtitle FROM announcements WHERE class_name='B4' AND (${announcementMatch.sql}) ORDER BY created_at DESC LIMIT 12`,announcementMatch.params),
      q(`SELECT r.id,r.title,r.description subtitle FROM resources r WHERE r.class_name='B4' AND (${resourceMatch.sql}) ORDER BY r.created_at DESC LIMIT 12`,resourceMatch.params),
      q(`SELECT id,title,description subtitle FROM exams WHERE class_name='B4' AND (${examMatch.sql}) ORDER BY created_at DESC LIMIT 12`,examMatch.params)
    ]);
    const results=[
      ...students[0].map(x=>({kind:'student',view:'students',id:x.id,title:x.title,subtitle:x.account_display_name&&x.account_display_name!==x.official_name?x.official_name:(x.code||'Class student'),label:'Student'})),
      ...teachers[0].map(x=>({kind:'teacher',view:'teachers',id:x.id,title:x.title,subtitle:x.account_display_name&&x.account_display_name!==x.official_name?x.official_name:(x.code||'Class teacher'),label:'Teacher'})),
      ...subjects[0].map(x=>({kind:'subject',view:'subjects',id:x.id,title:x.title,subtitle:x.subtitle||'Subject',label:'Subject'})),
      ...assignments[0].map(x=>({kind:'assignment',view:'assignments',id:x.id,title:x.title,subtitle:x.subtitle||x.description||'Assignment',label:'Task'})),
      ...announcements[0].map(x=>({kind:'announcement',view:'announcements',id:x.id,title:x.title,subtitle:x.subtitle||'Announcement',label:'Announcement'})),
      ...resources[0].map(x=>({kind:'resource',view:'resources',id:x.id,title:x.title,subtitle:x.subtitle||'Resource',label:'Resource'})),
      ...exams[0].map(x=>({kind:'exam',view:'exams',id:x.id,title:x.title,subtitle:x.subtitle||'Exam',label:'Exam'}))
    ];
    res.set('Cache-Control','no-store');
    res.json({results:results.slice(0,100)});
  }catch(error){
    console.error('Global search failed:',error);
    res.status(500).json({error:'Search failed'});
  }
});
app.get('/api/class-data', async (req,res)=>{
  try { res.json(await getBootstrap(req)); }
  catch(e) {
    console.error('Class data API failed:',e);
    res.status(500).json({error:'Could not load class data',detail:process.env.NODE_ENV==='production'?undefined:e.message});
  }
});

app.get('/api/auth/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  const user = await userById(req.session.userId);
  if (!user) return res.status(401).json({ error: 'Session expired' });
  res.json({ user });
});

app.post('/api/auth/activate', async (req, res) => {
  const { key, displayName, password } = req.body || {};
  if (!key || !displayName || !password || password.length < 8) {
    return res.status(400).json({ error: 'Key, display name and an 8+ character password are required' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const hash = crypto.createHash('sha256').update(String(key).trim()).digest('hex');
    const [keys] = await conn.execute(`
      SELECT * FROM activation_keys
      WHERE key_hash=? AND status='ACTIVE'
        AND (expires_at IS NULL OR expires_at>NOW()) FOR UPDATE
    `, [hash]);
    const k = keys[0];
    if (!k) throw new Error('Invalid, expired or already used activation key');

    const [existing] = await conn.execute(
      `SELECT id FROM users WHERE LOWER(display_name)=LOWER(?) LIMIT 1`,
      [displayName.trim()]
    );
    if (existing[0]) throw new Error('That display name is already in use');

    const identityColumn = k.person_type === 'TEACHER' ? 'teacher_id' : 'student_id';
    const [linked] = await conn.execute(
      `SELECT id FROM users WHERE ${identityColumn}=? LIMIT 1`,
      [k.person_type === 'TEACHER' ? k.teacher_id : k.student_id]
    );
    if (linked[0]) throw new Error('This B4 identity already has an account');

    const pw = await bcrypt.hash(password, 12);
    const [u] = await conn.execute(`
      INSERT INTO users(student_id,teacher_id,official_name,display_name,password_hash,role,status)
      VALUES(?,?,?,?,?,?,?)
    `, [
      k.student_id || null,
      k.teacher_id || null,
      k.official_name,
      displayName.trim(),
      pw,
      k.person_type === 'TEACHER' ? 'TEACHER' : 'STUDENT',
      'ACTIVE'
    ]);

    await conn.execute(
      `UPDATE activation_keys SET status='USED',used_at=NOW(),used_user_id=? WHERE id=?`,
      [u.insertId, k.id]
    );
    await conn.execute(`INSERT INTO security_logs(actor_user_id,action,details) VALUES(NULL,'ACTIVATION_USED',?)`,[`Account ${u.insertId} activated`]);
    await conn.execute(`INSERT INTO activity_logs(actor_user_id,action,entity_type,entity_id,details) VALUES(NULL,'ACCOUNT_ACTIVATED','user',?,?)`,[u.insertId,JSON.stringify({person_type:k.person_type})]);
    await conn.commit();
    res.json({ ok: true, message: 'Account created. You can now log in with your display name.' });
  } catch (e) {
    await conn.rollback();
    res.status(400).json({ error: e.message || 'Activation failed' });
  } finally {
    conn.release();
  }
});

app.post('/api/auth/password-reset/request', async (req,res)=>{
  try{
    if(!SENDLIBERTY_READY)return res.status(503).json({error:'Password reset email is not configured'});
    const email=String(req.body?.email||'').trim().toLowerCase();
    if(!email.includes('@')||!email.includes('.')||email.length<6)return res.status(400).json({error:'Please enter a valid Gmail address'});

    const [recent]=await q("SELECT GREATEST(1,60-TIMESTAMPDIFF(SECOND,created_at,NOW())) AS retry_after_seconds FROM password_reset_tokens WHERE email=? AND created_at>DATE_SUB(NOW(),INTERVAL 60 SECOND) AND used_at IS NULL ORDER BY id DESC LIMIT 1",[email]);
    if(recent[0])return res.status(429).json({error:'Please wait '+Number(recent[0].retry_after_seconds||60)+' seconds before requesting another code.'});

    const [rows]=await q("SELECT u.id,u.display_name,l.provider_email FROM linked_accounts l JOIN users u ON u.id=l.user_id WHERE l.provider='GOOGLE' AND LOWER(l.provider_email)=LOWER(?) AND u.status='ACTIVE' LIMIT 1",[email]);
    if(!rows[0])return res.status(404).json({error:'No B4 Class account is linked to this Gmail address'});

    const otp=String(crypto.randomInt(1000,10000));
    const otpHash=await bcrypt.hash(otp,10);
    // Create the new code first so a successful email can never contain an
    // OTP that has no matching database record.
    const [inserted]=await q("INSERT INTO password_reset_tokens(user_id,email,otp_hash,expires_at) VALUES(?,?,?,DATE_ADD(NOW(),INTERVAL 10 MINUTE))",[rows[0].id,email,otpHash]);
    try{
      await sendPasswordResetEmail({to:email,displayName:rows[0].display_name,otp});
    }catch(sendError){
      await q("UPDATE password_reset_tokens SET used_at=NOW() WHERE id=? AND used_at IS NULL",[inserted.insertId]);
      throw sendError;
    }
    // Invalidate older codes only after the new email has been accepted.
    await q("UPDATE password_reset_tokens SET used_at=NOW() WHERE user_id=? AND id<>? AND used_at IS NULL",[rows[0].id,inserted.insertId]);
    res.json({ok:true,message:'Verification code sent.',maskedEmail:maskResetEmail(email)});
  }catch(e){
    console.error('Password reset request failed:',e.message);
    const message=String(e.message||'');
    if(/origin not allowed/i.test(message))return res.status(503).json({error:'Email provider rejected this website origin. Add the exact website domain to the Sendliberty API key allowed origins, and set SENDLIB_ORIGIN in Railway.'});
    res.status(500).json({error:'Could not send the verification code'});
  }
});

app.post('/api/auth/password-reset/verify', async (req,res)=>{
  try{
    const email=String(req.body?.email||'').trim().toLowerCase();
    const otp=String(req.body?.otp||'').trim();
    if(!email.includes('@')||!email.includes('.')||email.length<6||otp.length!==4||!otp.split('').every(ch=>ch>='0'&&ch<='9'))return res.status(400).json({error:'Enter the 4-digit verification code'});
    const [rows]=await q("SELECT * FROM password_reset_tokens WHERE email=? AND used_at IS NULL AND verified_at IS NULL ORDER BY id DESC LIMIT 1",[email]);
    const token=rows[0];
    if(!token)return res.status(400).json({error:'This verification code is invalid or expired'});
    if(new Date(token.expires_at).getTime()<=Date.now())return res.status(400).json({error:'This verification code has expired. Request a new one.'});
    if(Number(token.attempts)>=Number(token.max_attempts))return res.status(429).json({error:'Too many incorrect attempts. Request a new code.'});
    const matches=await bcrypt.compare(otp,String(token.otp_hash||''));
    if(!matches){
      await q("UPDATE password_reset_tokens SET attempts=attempts+1 WHERE id=? AND verified_at IS NULL AND used_at IS NULL",[token.id]);
      return res.status(400).json({error:'Incorrect verification code'});
    }
    const resetToken=crypto.randomBytes(32).toString('hex');
    const resetHash=crypto.createHash('sha256').update(resetToken).digest('hex');
    const [updated]=await q("UPDATE password_reset_tokens SET verified_at=NOW(),reset_token_hash=?,reset_token_expires_at=DATE_ADD(NOW(),INTERVAL 10 MINUTE) WHERE id=? AND verified_at IS NULL AND used_at IS NULL",[resetHash,token.id]);
    if(!updated.affectedRows)return res.status(400).json({error:'This verification code has already been used. Request a new one.'});
    res.json({ok:true,resetToken});
  }catch(e){
    console.error('Password reset verification failed:',e.message);
    res.status(500).json({error:'Could not verify the code'});
  }
});

app.post('/api/auth/password-reset/complete', async (req,res)=>{
  const resetToken=String(req.body?.resetToken||'').trim();
  const newPassword=String(req.body?.newPassword||'');
  const confirmPassword=String(req.body?.confirmPassword||'');
  if(!resetToken)return res.status(400).json({error:'Reset session is missing. Start again.'});
  if(newPassword.length<8)return res.status(400).json({error:'New password must be at least 8 characters'});
  if(newPassword!==confirmPassword)return res.status(400).json({error:'Passwords do not match'});

  const resetHash=crypto.createHash('sha256').update(resetToken).digest('hex');
  const passwordHash=await bcrypt.hash(newPassword,12);
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute("SELECT * FROM password_reset_tokens WHERE reset_token_hash=? AND verified_at IS NOT NULL AND used_at IS NULL AND reset_token_expires_at>NOW() ORDER BY id DESC LIMIT 1 FOR UPDATE",[resetHash]);
    const token=rows[0];
    if(!token){
      await conn.rollback();
      return res.status(400).json({error:'This reset session is invalid or expired'});
    }
    await conn.execute("UPDATE users SET password_hash=?,session_version=COALESCE(session_version,1)+1 WHERE id=?",[passwordHash,token.user_id]);
    await conn.execute("UPDATE password_reset_tokens SET used_at=NOW() WHERE id=? AND used_at IS NULL",[token.id]);
    await conn.execute("INSERT INTO security_logs(actor_user_id,action,details) VALUES(NULL,'PASSWORD_RESET',?)",['Password reset completed for user '+token.user_id]);
    await conn.commit();
    res.json({ok:true,message:'Password reset successfully'});
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Password reset completion failed:',e.message);
    res.status(500).json({error:'Could not reset the password'});
  }finally{
    conn.release();
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { login, password } = req.body || {};
  const [rows] = await q(
    `SELECT * FROM users WHERE LOWER(display_name)=LOWER(?) AND status='ACTIVE' LIMIT 1`,
    [login || '']
  );
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || '', u.password_hash))) {
    return res.status(401).json({ error: 'Invalid login or password' });
  }
  req.session.userId = u.id;
  req.session.role = u.role;
  req.session.sessionVersion = Number(u.session_version||1);
  await audit(req,'LOGIN','user',u.id);
  res.json({ ok: true, user: await userById(u.id) });
});

app.post('/api/auth/logout',(req,res)=>{const uid=req.session.userId;req.session.destroy(()=>{if(uid)q('INSERT INTO activity_logs(actor_user_id,action,entity_type,entity_id) VALUES(?,?,?,?)',[uid,'LOGOUT','user',uid]).catch(()=>{});res.json({ok:true});});});

app.post('/api/auth/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters' });
  }
  const [r] = await q(`SELECT password_hash FROM users WHERE id=?`, [req.session.userId]);
  if (!r[0] || !(await bcrypt.compare(currentPassword || '', r[0].password_hash))) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  await q(`UPDATE users SET password_hash=? WHERE id=?`, [await bcrypt.hash(newPassword, 12), req.session.userId]);
  await q(`INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)`, [req.session.userId,'PASSWORD_CHANGED','User changed their password']);
  await audit(req,'PASSWORD_CHANGED','user',req.session.userId);
  res.json({ ok: true });
});

app.patch('/api/auth/profile', requireAuth, async (req, res) => {
  const { displayName } = req.body || {};
  if (!displayName || displayName.trim().length < 2) {
    return res.status(400).json({ error: 'Display name is too short' });
  }
  const [x] = await q(
    `SELECT id FROM users WHERE LOWER(display_name)=LOWER(?) AND id<>? LIMIT 1`,
    [displayName.trim(), req.session.userId]
  );
  if (x[0]) return res.status(400).json({ error: 'That display name is already in use' });
  await q(`UPDATE users SET display_name=? WHERE id=?`, [displayName.trim(), req.session.userId]);
  await audit(req,'PROFILE_UPDATED','user',req.session.userId,{displayName:displayName.trim()});
  res.json({ ok: true, user: await userById(req.session.userId) });
});

app.post('/api/reports',requireAuth,reportUpload.array('files',5),async(req,res)=>{
  const description=String(req.body?.description||'').trim();
  if(description.length<10||description.length>5000)return res.status(400).json({error:'Please describe the problem in 10 to 5000 characters'});
  const files=req.files||[];
  const allowed=new Set(['image/jpeg','image/png','image/webp','image/gif','image/avif','video/mp4','video/webm','video/quicktime']);
  if(files.some(f=>!allowed.has(String(f.mimetype||'').toLowerCase())))return res.status(400).json({error:'Only image and video attachments are allowed'});
  const [users]=await q("SELECT display_name,role FROM users WHERE id=? AND status='ACTIVE' LIMIT 1",[req.session.userId]);
  if(!users[0])return res.status(401).json({error:'Please sign in again'});
  const [created]=await q("INSERT INTO b4_bug_reports(user_id,reporter_name,reporter_role,description) VALUES(?,?,?,?)",[req.session.userId,users[0].display_name,users[0].role,description]);
  for(const f of files){
    const filename=String(f.originalname||'attachment').replace(/[\/\\\x00-\x1f]/g,'_').slice(0,255)||'attachment';
    await q('INSERT INTO b4_bug_report_files(report_id,filename,mime_type,data,size_bytes) VALUES(?,?,?,?,?)',[created.insertId,filename,f.mimetype,f.buffer,f.size]);
  }
  await audit(req,'BUG_REPORT_CREATED','bug_report',created.insertId,{attachment_count:files.length});
  res.status(201).json({ok:true,id:created.insertId});
});

app.get('/api/admin/reports',requirePermission('MANAGE_REPORTS'),async(req,res)=>{
  const [reports]=await q("SELECT id,user_id,reporter_name,reporter_role,description,status,resolved_by,resolved_at,created_at,updated_at FROM b4_bug_reports ORDER BY CASE status WHEN 'OPEN' THEN 0 WHEN 'IN_PROGRESS' THEN 1 ELSE 2 END,created_at DESC");
  const ids=reports.map(r=>r.id);
  let attachments=[];
  if(ids.length){
    const [rows]=await q('SELECT id,report_id,filename,mime_type,size_bytes,created_at FROM b4_bug_report_files WHERE report_id IN ('+ids.map(()=>'?').join(',')+') ORDER BY id',[...ids]);
    attachments=rows;
  }
  res.json({reports:reports.map(r=>({...r,files:attachments.filter(f=>Number(f.report_id)===Number(r.id))}))});
});
app.patch('/api/admin/reports/:id/status',requirePermission('MANAGE_REPORTS'),async(req,res)=>{
  const id=Number(req.params.id),status=String(req.body?.status||'').toUpperCase();
  if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid report'});
  if(!['OPEN','IN_PROGRESS','RESOLVED'].includes(status))return res.status(400).json({error:'Invalid report status'});
  const [found]=await q('SELECT id,status FROM b4_bug_reports WHERE id=? LIMIT 1',[id]);
  if(!found[0])return res.status(404).json({error:'Report not found'});
  await q("UPDATE b4_bug_reports SET status=?,resolved_by=?,resolved_at=? WHERE id=?",[status,status==='RESOLVED'?req.session.userId:null,status==='RESOLVED'?new Date():null,id]);
  await audit(req,'BUG_REPORT_STATUS_CHANGED','bug_report',id,{from:found[0].status,to:status});
  res.json({ok:true,status});
});
app.get('/api/admin/reports/:reportId/files/:fileId',requirePermission('MANAGE_REPORTS'),async(req,res)=>{
  const reportId=Number(req.params.reportId),fileId=Number(req.params.fileId);
  if(!Number.isSafeInteger(reportId)||!Number.isSafeInteger(fileId))return res.status(400).end();
  const [rows]=await q('SELECT filename,mime_type,data FROM b4_bug_report_files WHERE id=? AND report_id=? LIMIT 1',[fileId,reportId]);
  if(!rows[0])return res.status(404).end();
  res.setHeader('Content-Type',rows[0].mime_type);
  res.setHeader('Content-Disposition',"inline; filename*=UTF-8''"+encodeURIComponent(rows[0].filename));
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(rows[0].data);
});

app.get('/api/admin/site', requirePermission('MANAGE_SITE'), async (req,res)=>{
  const [rows]=await q('SELECT is_locked,lock_message,updated_by,updated_at FROM site_settings WHERE id=1 LIMIT 1');
  res.json({site:rows[0]||{is_locked:0,lock_message:''}});
});
app.patch('/api/admin/site', requirePermission('MANAGE_SITE'), async (req,res)=>{
  const locked=!!req.body?.locked;
  const message=String(req.body?.message||'').trim();
  if(locked&&!message)return res.status(400).json({error:'Please enter the message visitors should see while the site is locked'});
  await q('UPDATE site_settings SET is_locked=?,lock_message=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE id=1',[locked?1:0,message,req.session.userId]);
  await audit(req,locked?'SITE_LOCKED':'SITE_OPENED','site',1,{locked,message:locked?message:null});
  pushGlobalEvent('site-status',{locked});
  res.json({ok:true,site:{is_locked:locked?1:0,lock_message:message}});
});
app.get('/api/admin/permissions', requireAnyPermission(['MANAGE_PERMISSIONS','MANAGE_ROLES','MANAGE_ADMINS']), async (req,res)=>{
  const [permissions]=await q('SELECT id,code,label FROM permissions ORDER BY code');
  res.json({permissions});
});

app.get('/api/admin/users', requireAnyPermission(['MANAGE_ROLES','MANAGE_ADMINS']), async (req,res)=>{
  const [users]=await q('SELECT u.id,u.display_name,u.official_name,u.role,u.is_super_admin,u.status,u.student_id,u.teacher_id,s.student_code,t.teacher_code FROM users u LEFT JOIN students s ON s.id=u.student_id LEFT JOIN teachers t ON t.id=u.teacher_id ORDER BY u.display_name');
  const result=[];
  for(const u of users){
    const [direct]=await q('SELECT p.code FROM user_permissions up JOIN permissions p ON p.id=up.permission_id WHERE up.user_id=? ORDER BY p.code',[u.id]);
    result.push({...u,direct_permissions:direct.map(x=>x.code),effective_permissions:await getPermissionCodes(u.id)});
  }
  res.json({users:result});
});

app.put('/api/admin/users/:id/permissions', requireAnyPermission(['MANAGE_PERMISSIONS','MANAGE_ROLES','MANAGE_ADMINS']), async (req,res)=>{
  const targetId=Number(req.params.id);
  const codes=Array.isArray(req.body?.permissionCodes)
    ? [...new Set(req.body.permissionCodes.map(x=>String(x).trim()).filter(Boolean))]
    : [];
  if(!Number.isSafeInteger(targetId)) return res.status(400).json({error:'Invalid user id'});
  const [targetRows]=await q('SELECT id,role,is_super_admin,status FROM users WHERE id=? LIMIT 1',[targetId]);
  const target=targetRows[0];
  if(!target) return res.status(404).json({error:'User not found'});
  if(Number(target.is_super_admin)===1) return res.status(403).json({error:'Super Admin always has every permission'});

  // Validate against the canonical server-side permission catalog.
  const invalid=codes.filter(code=>!PERMISSION_DEFS.some(def=>def[0]===code));
  if(invalid.length) return res.status(400).json({error:'One or more permissions are invalid',invalid});

  // Self-heal older databases so every current permission exists.
  for(const [code,label] of PERMISSION_DEFS){
    await q('INSERT IGNORE INTO permissions(code,label) VALUES(?,?)',[code,label]);
  }

  // mysql2 does not expand an array passed to a single IN (?) placeholder.
  // Use one placeholder per code so the validation works correctly.
  const [valid]=codes.length
    ? await q('SELECT id,code FROM permissions WHERE code IN ('+codes.map(()=>'?').join(',')+')',[...codes])
    : [[]];
  const validCodes=new Set(valid.map(x=>x.code));
  if(valid.length!==codes.length || codes.some(code=>!validCodes.has(code))){
    return res.status(400).json({error:'One or more permissions are invalid',invalid:codes.filter(code=>!validCodes.has(code))});
  }
  await q('DELETE FROM user_permissions WHERE user_id=?',[targetId]);
  for(const p of valid) await q('INSERT INTO user_permissions(user_id,permission_id,granted_by) VALUES(?,?,?)',[targetId,p.id,req.session.userId]);
  await q('INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)',[req.session.userId,'PERMISSIONS_UPDATED',JSON.stringify({target_user_id:targetId,permissions:codes})]);
  await audit(req,'PERMISSIONS_UPDATED','user',targetId,{permissions:codes});
  const effectivePermissions=await getPermissionCodes(targetId);
  pushUserEvent(targetId,'permissions-changed',{userId:targetId,permissions:effectivePermissions});
  res.json({ok:true,permissions:effectivePermissions});
});

app.patch('/api/admin/users/:id/role', requireAnyPermission(['MANAGE_ROLES','MANAGE_ACCOUNTS','MANAGE_ADMINS']), async (req,res)=>{
  const targetId=Number(req.params.id), role=String(req.body?.role||'').toUpperCase();
  const studentId=req.body?.studentId?Number(req.body.studentId):null;
  const teacherId=req.body?.teacherId?Number(req.body.teacherId):null;
  if(!Number.isSafeInteger(targetId)||!['STUDENT','TEACHER'].includes(role)) return res.status(400).json({error:'Role must be STUDENT or TEACHER'});
  const [target]=await q('SELECT id,role,is_super_admin FROM users WHERE id=? LIMIT 1',[targetId]);
  if(!target[0]) return res.status(404).json({error:'User not found'});
  if(Number(target[0].is_super_admin)===1) return res.status(403).json({error:'Super Admin is a system flag, not an assignable role'});
  if(role==='TEACHER'){
    if(!Number.isSafeInteger(teacherId)) return res.status(400).json({error:'Select the teacher profile to link to this account'});
    const [p]=await q("SELECT id FROM teachers WHERE id=? AND class_name='B4' LIMIT 1",[teacherId]);
    if(!p[0]) return res.status(400).json({error:'Teacher profile not found'});
    const [used]=await q('SELECT id FROM users WHERE teacher_id=? AND id<>? LIMIT 1',[teacherId,targetId]);
    if(used[0]) return res.status(400).json({error:'That teacher profile is already linked to another account'});
    await q('UPDATE users SET role=?,teacher_id=?,student_id=NULL WHERE id=?',['TEACHER',teacherId,targetId]);
  }else{
    if(!Number.isSafeInteger(studentId)) return res.status(400).json({error:'Select the student profile to link to this account'});
    const [p]=await q("SELECT id FROM students WHERE id=? AND class_name='B4' LIMIT 1",[studentId]);
    if(!p[0]) return res.status(400).json({error:'Student profile not found'});
    const [used]=await q('SELECT id FROM users WHERE student_id=? AND id<>? LIMIT 1',[studentId,targetId]);
    if(used[0]) return res.status(400).json({error:'That student profile is already linked to another account'});
    await q('UPDATE users SET role=?,student_id=?,teacher_id=NULL WHERE id=?',['STUDENT',studentId,targetId]);
  }
  await audit(req,'ROLE_UPDATED','user',targetId,{role,studentId,teacherId});
  res.json({ok:true,user:await userById(targetId)});
});

app.patch('/api/admin/users/:id/identity', requireAnyPermission(['MANAGE_ACCOUNTS','MANAGE_ROLES','MANAGE_ADMINS']), async (req,res)=>{
  const targetId=Number(req.params.id), type=String(req.body?.type||'').toUpperCase();
  const identityId=Number(req.body?.identityId);
  if(!Number.isSafeInteger(targetId)||!['STUDENT','TEACHER','NONE'].includes(type)) return res.status(400).json({error:'Invalid identity type'});
  const [target]=await q('SELECT id,is_super_admin FROM users WHERE id=? LIMIT 1',[targetId]);
  if(!target[0]) return res.status(404).json({error:'User not found'});
  if(type==='NONE'){
    await q('UPDATE users SET student_id=NULL,teacher_id=NULL WHERE id=?',[targetId]);
  }else if(type==='STUDENT'){
    if(!Number.isSafeInteger(identityId))return res.status(400).json({error:'Student profile is required'});
    const [p]=await q("SELECT id FROM students WHERE id=? AND class_name='B4' LIMIT 1",[identityId]);if(!p[0])return res.status(400).json({error:'Student profile not found'});
    const [used]=await q('SELECT id FROM users WHERE student_id=? AND id<>? LIMIT 1',[identityId,targetId]);if(used[0])return res.status(400).json({error:'That student profile is already linked to another account'});
    await q('UPDATE users SET student_id=?,teacher_id=NULL WHERE id=?',[identityId,targetId]);
  }else{
    if(!Number.isSafeInteger(identityId))return res.status(400).json({error:'Teacher profile is required'});
    const [p]=await q("SELECT id FROM teachers WHERE id=? AND class_name='B4' LIMIT 1",[identityId]);if(!p[0])return res.status(400).json({error:'Teacher profile not found'});
    const [used]=await q('SELECT id FROM users WHERE teacher_id=? AND id<>? LIMIT 1',[identityId,targetId]);if(used[0])return res.status(400).json({error:'That teacher profile is already linked to another account'});
    await q('UPDATE users SET teacher_id=?,student_id=NULL WHERE id=?',[identityId,targetId]);
  }
  await audit(req,'IDENTITY_LINK_UPDATED','user',targetId,{type,identityId:type==='NONE'?null:identityId});
  res.json({ok:true,user:await userById(targetId)});
});

app.get('/api/admin/activation-keys', requirePermission('MANAGE_KEYS'), async (req, res) => {
  const [keys] = await q(`
    SELECT ak.id,ak.key_preview,ak.key_value,ak.status,ak.created_at,ak.expires_at,
           COALESCE(s.display_name,t.display_name) person_name,ak.person_type
    FROM activation_keys ak
    LEFT JOIN students s ON s.id=ak.student_id
    LEFT JOIN teachers t ON t.id=ak.teacher_id
    ORDER BY ak.created_at DESC
  `);
  res.json({ keys });
});

app.post('/api/admin/activation-keys', requirePermission('MANAGE_KEYS'), async (req, res) => {
  const { personType, personId } = req.body || {};
  if (!['STUDENT', 'TEACHER'].includes(personType)) {
    return res.status(400).json({ error: 'Invalid person type' });
  }
  const table = personType === 'STUDENT' ? 'students' : 'teachers';
  const [p] = await q(`SELECT id,official_name,display_name FROM ${table} WHERE id=? LIMIT 1`, [personId]);
  if (!p[0]) return res.status(404).json({ error: 'Person not found' });

  const raw = `B4-${crypto.randomBytes(4).toString('hex').toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  await q(`
    INSERT INTO activation_keys(key_hash,key_preview,key_value,person_type,student_id,teacher_id,official_name,created_by)
    VALUES(?,?,?,?,?,?,?,?)
  `, [
    hash,
    raw.slice(0, 11) + '…',
    raw,
    personType,
    personType === 'STUDENT' ? personId : null,
    personType === 'TEACHER' ? personId : null,
    p[0].official_name,
    req.session.userId
  ]);
  await q(`INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)`,[req.session.userId,'ACTIVATION_CREATED',`${personType} ${personId}`]);
  await audit(req,'ACTIVATION_CREATED',personType.toLowerCase(),personId);
  res.json({ ok: true, key: raw });
});

app.post('/api/admin/activation-keys/:id/delete', requirePermission('MANAGE_KEYS'), async (req,res)=>{
  try {
    const id=String(req.params.id||'').trim();
    if(!/^\\d+$/.test(id)) return res.status(400).json({error:'Invalid activation key'});
    const [r]=await q('DELETE FROM activation_keys WHERE id=?',[id]);
    if(!r.affectedRows) return res.status(404).json({error:'Activation key not found'});
    try { await q("INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)",[req.session.userId,'ACTIVATION_DELETED',id]); } catch(e) { console.error('Security log failed:',e.message); }
    await audit(req,'ACTIVATION_DELETED','activation_key',Number(id));
    res.json({ok:true});
  } catch(e) {
    console.error('Activation key delete failed:',e);
    res.status(500).json({error:e?.message||'Failed to delete activation key'});
  }
});

app.post('/api/admin/activation-keys/:id/revoke', requirePermission('MANAGE_KEYS'), async (req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)) return res.status(400).json({error:'Invalid activation key'});
  const [r]=await q("UPDATE activation_keys SET status='REVOKED' WHERE id=? AND status='ACTIVE'",[id]);
  if(!r.affectedRows) return res.status(404).json({error:'Active activation key not found'});
  await q("INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)",[req.session.userId,'ACTIVATION_REVOKED',String(id)]);
  await audit(req,'ACTIVATION_REVOKED','activation_key',id);
  res.json({ok:true});
});

app.delete('/api/admin/activation-keys/:id', requirePermission('MANAGE_KEYS'), async (req,res)=>{
  const id=String(req.params.id||'').trim();
  if(!id) return res.status(400).json({error:'Invalid activation key'});
  const [r]=await q('DELETE FROM activation_keys WHERE id=?',[id]);
  if(!r.affectedRows) return res.status(404).json({error:'Activation key not found'});
  await q("INSERT INTO security_logs(actor_user_id,action,details) VALUES(?,?,?)",[req.session.userId,'ACTIVATION_DELETED',id]);
  await audit(req,'ACTIVATION_DELETED','activation_key',id);
  res.json({ok:true});
});

app.post('/api/admin/teachers',requirePermission('MANAGE_TEACHERS'),async(req,res)=>{
  const {teacherCode,officialName,displayName}=req.body||{};if(!teacherCode||!officialName||!displayName)return res.status(400).json({error:'Teacher code, official name and display name are required'});
  try{const [r]=await q("INSERT INTO teachers(teacher_code,official_name,display_name,class_name) VALUES(?,?,?,'B4')",[teacherCode.trim(),officialName.trim(),displayName.trim()]);await audit(req,'TEACHER_CREATED','teacher',r.insertId,{teacherCode:teacherCode.trim()});res.json({ok:true,id:r.insertId});}catch(e){res.status(400).json({error:e.code==='ER_DUP_ENTRY'?'Teacher code already exists':e.message});}
});
app.patch('/api/admin/teachers/:id',requirePermission('MANAGE_TEACHERS'),async(req,res)=>{const id=Number(req.params.id),{teacherCode,officialName,displayName}=req.body||{};if(!teacherCode||!officialName||!displayName)return res.status(400).json({error:'Teacher code, official name and display name are required'});try{const [r]=await q("UPDATE teachers SET teacher_code=?,official_name=?,display_name=? WHERE id=? AND class_name='B4'",[String(teacherCode).trim(),String(officialName).trim(),String(displayName).trim(),id]);if(!r.affectedRows)return res.status(404).json({error:'Teacher not found'});await audit(req,'TEACHER_UPDATED','teacher',id);res.json({ok:true});}catch(e){res.status(400).json({error:e.code==='ER_DUP_ENTRY'?'Teacher code already exists':e.message})}});
app.delete('/api/admin/teachers/:id',requirePermission('MANAGE_TEACHERS'),async(req,res)=>{const id=Number(req.params.id);const [r]=await q("DELETE FROM teachers WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Teacher not found'});await audit(req,'TEACHER_DELETED','teacher',id);res.json({ok:true});});
app.post('/api/admin/subjects',requirePermission('MANAGE_SUBJECTS'),async(req,res)=>{
  const {name,teacherName='',progress=0}=req.body||{};if(!name?.trim())return res.status(400).json({error:'Subject name is required'});
  try{const [r]=await q("INSERT INTO subjects(name,class_name,teacher_name,progress) VALUES(?,'B4',?,?)",[name.trim(),String(teacherName||'').trim()||null,Math.max(0,Math.min(100,Number(progress)||0))]);await audit(req,'SUBJECT_CREATED','subject',r.insertId,{name:name.trim()});res.json({ok:true,id:r.insertId});}catch(e){res.status(400).json({error:e.code==='ER_DUP_ENTRY'?'Subject already exists':e.message});}
});
app.patch('/api/admin/subjects/:id',requirePermission('MANAGE_SUBJECTS'),async(req,res)=>{const id=Number(req.params.id),{name,teacherName='',progress=0}=req.body||{};const [r]=await q("UPDATE subjects SET name=?,teacher_name=?,progress=? WHERE id=? AND class_name='B4'",[String(name||'').trim(),String(teacherName||'').trim()||null,Math.max(0,Math.min(100,Number(progress)||0)),id]);if(!r.affectedRows)return res.status(404).json({error:'Subject not found'});await audit(req,'SUBJECT_UPDATED','subject',id);res.json({ok:true});});
app.delete('/api/admin/subjects/:id',requirePermission('MANAGE_SUBJECTS'),async(req,res)=>{const id=Number(req.params.id),[r]=await q("DELETE FROM subjects WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Subject not found'});await audit(req,'SUBJECT_DELETED','subject',id);res.json({ok:true});});

app.get('/api/admin/people', requireAnyPermission(['MANAGE_ACCOUNTS','MANAGE_ADMINS','MANAGE_STUDENTS','MANAGE_TEACHERS','MANAGE_KEYS']), async (req,res) => {
  const [students] = await q(`SELECT id,student_code,official_name,display_name,avatar_url FROM students WHERE class_name='B4' ORDER BY display_name`);
  const [teachers] = await q(`SELECT id,teacher_code,official_name,display_name,avatar_url FROM teachers WHERE class_name='B4' ORDER BY display_name`);
  res.json({ students, teachers });
});

app.post('/api/admin/students', requirePermission('MANAGE_STUDENTS'), async (req,res) => {
  const { studentCode, officialName, displayName, specialization='Telecommunication' } = req.body || {};
  if (!studentCode || !officialName || !displayName) return res.status(400).json({error:'Student code, official name and display name are required'});
  try {
    const [r] = await q(`INSERT INTO students(student_code,official_name,display_name,class_name,specialization) VALUES(?,?,?,'B4',?)`,
      [studentCode.trim(),officialName.trim(),displayName.trim(),specialization.trim()]);
    await q(`INSERT INTO activity_logs(actor_user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)`,
      [req.session.userId,'STUDENT_CREATED','student',r.insertId,studentCode.trim()]);
    res.json({ok:true,id:r.insertId});
  } catch(e) {
    res.status(400).json({error:e.code==='ER_DUP_ENTRY'?'Student code already exists':e.message});
  }
});
app.patch('/api/admin/students/:id',requirePermission('MANAGE_STUDENTS'),async(req,res)=>{const id=Number(req.params.id),{studentCode,officialName,displayName}=req.body||{};if(!studentCode||!officialName||!displayName)return res.status(400).json({error:'Student code, official name and display name are required'});try{const [r]=await q("UPDATE students SET student_code=?,official_name=?,display_name=? WHERE id=? AND class_name='B4'",[String(studentCode).trim(),String(officialName).trim(),String(displayName).trim(),id]);if(!r.affectedRows)return res.status(404).json({error:'Student not found'});await audit(req,'STUDENT_UPDATED','student',id);res.json({ok:true});}catch(e){res.status(400).json({error:e.code==='ER_DUP_ENTRY'?'Student code already exists':e.message})}});

const imageUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024},fileFilter:(req,file,cb)=>cb(null,['image/png','image/jpeg','image/webp'].includes(file.mimetype))});
app.delete('/api/admin/students/:id',requirePermission('MANAGE_STUDENTS'),async(req,res)=>{const id=Number(req.params.id);const [r]=await q("DELETE FROM students WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Student not found'});await audit(req,'STUDENT_DELETED','student',id);res.json({ok:true});});
async function compressAvatarBuffer(buffer){return sharp(buffer,{failOn:'error'}).rotate().resize({width:512,height:512,fit:'inside',withoutEnlargement:true}).webp({quality:78,effort:4}).toBuffer();}
async function saveAvatar(type,id,file){const compressed=await compressAvatarBuffer(file.buffer);await q('INSERT INTO profile_images(entity_type,entity_id,mime_type,data) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE mime_type=VALUES(mime_type),data=VALUES(data)',[type,id,'image/webp',compressed]);return '/api/profile-images/'+type+'/'+id;}
app.get('/api/profile-images/:type/:id',async(req,res)=>{const type=String(req.params.type),id=Number(req.params.id);if(!['user','student','teacher'].includes(type)||!Number.isSafeInteger(id))return res.status(400).end();const [r]=await q('SELECT mime_type,data FROM profile_images WHERE entity_type=? AND entity_id=? LIMIT 1',[type,id]);if(!r[0])return res.status(404).end();res.setHeader('Content-Type',r[0].mime_type);res.setHeader('Cache-Control','public,max-age=300');res.send(r[0].data);});
app.get('/api/classroom/creator-photo/:id',async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||id<=0)return res.status(400).end();
  const [rows]=await q("SELECT mime_type,data FROM profile_images WHERE entity_type='classroom' AND entity_id=? LIMIT 1",[id]);
  if(!rows[0])return res.status(404).end();
  res.setHeader('Content-Type',rows[0].mime_type||'image/webp');
  res.setHeader('Cache-Control','public,max-age=3600,stale-while-revalidate=86400');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.send(rows[0].data);
});
app.post('/api/auth/avatar',requireAuth,imageUpload.single('file'),async(req,res)=>{
  if(!req.file)return res.status(400).json({error:'PNG, JPG or WEBP image required'});
  const url=await saveAvatar('user',req.session.userId,req.file);
  await q('UPDATE users SET avatar_url=? WHERE id=?',[url,req.session.userId]);
  await audit(req,'AVATAR_UPDATED','user',req.session.userId);
  const avatar=url+'?v='+Date.now();
  pushChatEvent('profile',{type:'profile',userId:req.session.userId,avatar_url:avatar});pushTeacherChatEvent('profile',{type:'profile',userId:req.session.userId,avatar_url:avatar});
  res.json({ok:true,avatar_url:avatar,user:await userById(req.session.userId)});
});
app.post('/api/admin/students/:id/avatar',requirePermission('MANAGE_STUDENTS'),imageUpload.single('file'),async(req,res)=>{const id=Number(req.params.id);if(!req.file)return res.status(400).json({error:'PNG, JPG or WEBP image required'});const [r]=await q("SELECT id FROM students WHERE id=? AND class_name='B4' LIMIT 1",[id]);if(!r[0])return res.status(404).json({error:'Student not found'});const url=await saveAvatar('student',id,req.file);await q('UPDATE students SET avatar_url=? WHERE id=?',[url,id]);const [linked]=await q('SELECT id FROM users WHERE student_id=? AND status=\'ACTIVE\'',[id]);for(const u of linked)await q('UPDATE users SET avatar_url=? WHERE id=?',[url,u.id]);await audit(req,'AVATAR_UPDATED','student',id);for(const u of linked){pushChatEvent('profile',{type:'profile',userId:u.id,avatar_url:url+'?v='+Date.now()});pushTeacherChatEvent('profile',{type:'profile',userId:u.id,avatar_url:url+'?v='+Date.now()});}res.json({ok:true,avatar_url:url+'?v='+Date.now()});});
app.post('/api/admin/teachers/:id/avatar',requirePermission('MANAGE_TEACHERS'),imageUpload.single('file'),async(req,res)=>{const id=Number(req.params.id);if(!req.file)return res.status(400).json({error:'PNG, JPG or WEBP image required'});const [r]=await q("SELECT id FROM teachers WHERE id=? AND class_name='B4' LIMIT 1",[id]);if(!r[0])return res.status(404).json({error:'Teacher not found'});const url=await saveAvatar('teacher',id,req.file);await q('UPDATE teachers SET avatar_url=? WHERE id=?',[url,id]);const [linked]=await q('SELECT id FROM users WHERE teacher_id=? AND status=\'ACTIVE\'',[id]);for(const u of linked)await q('UPDATE users SET avatar_url=? WHERE id=?',[url,u.id]);await audit(req,'AVATAR_UPDATED','teacher',id);for(const u of linked)pushChatEvent('profile',{type:'profile',userId:u.id,avatar_url:url+'?v='+Date.now()});res.json({ok:true,avatar_url:url+'?v='+Date.now()});});
app.post('/api/admin/assignments', requirePermission('MANAGE_ASSIGNMENTS'), async (req,res) => {
  const {title,description='',subjectId=null,dueAt=null} = req.body || {};
  if(!title?.trim()) return res.status(400).json({error:'Assignment title is required'});
  const startMs=Date.now(), dueMs=cairoEpoch(dueAt);
  if(dueAt && !Number.isFinite(dueMs)) return res.status(400).json({error:'Invalid deadline'});
  if(dueMs!==null && dueMs<=startMs) return res.status(400).json({error:'Deadline must be after the current time'});
  const [r]=await q(`INSERT INTO assignments(title,description,subject_id,class_name,due_at,timer_started_ms,due_at_ms,created_by) VALUES(?,?,?,'B4',?,?,?,?)`,
    [title.trim(),description.trim(),subjectId||null,dueAt||null,startMs,dueMs,req.session.userId]);
  await audit(req,'ASSIGNMENT_CREATED','assignment',r.insertId,{title:title.trim()});await notifyClassExcept(req.session.userId,{type:'assignment',title:'New Assignment',body:title.trim(),entityId:r.insertId,url:'/?view=assignments&id='+r.insertId});res.json({ok:true,id:r.insertId});
});
app.post('/api/admin/assignments/:id/file', requirePermission('MANAGE_ASSIGNMENTS'), assignmentUpload.single('file'), async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id)||!req.file)return res.status(400).json({error:'Valid assignment id and image/PDF file are required'});try{await assertTeacherOwner(req,'assignments',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const [a]=await q("SELECT id FROM assignments WHERE id=? AND class_name='B4' LIMIT 1",[id]);if(!a[0])return res.status(404).json({error:'Assignment not found'});await q('DELETE FROM assignment_files WHERE assignment_id=?',[id]);const [r]=await q('INSERT INTO assignment_files(assignment_id,filename,mime_type,data) VALUES(?,?,?,?)',[id,req.file.originalname,req.file.mimetype,req.file.buffer]);await audit(req,'ASSIGNMENT_FILE_UPLOADED','assignment',id,{filename:req.file.originalname});res.json({ok:true,fileId:r.insertId})});
app.delete('/api/admin/assignments/:id/file',requirePermission('MANAGE_ASSIGNMENTS'),async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid assignment id'});try{await assertTeacherOwner(req,'assignments',id);const [r]=await q('DELETE FROM assignment_files WHERE assignment_id=?',[id]);if(!r.affectedRows)return res.status(404).json({error:'Assignment file not found'});await audit(req,'ASSIGNMENT_FILE_DELETED','assignment',id,null);res.json({ok:true})}catch(e){res.status(e.statusCode||500).json({error:e.message||'Could not delete assignment file'})}});
app.get('/api/assignments/files/:id', requireAuth, async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).end();const [rows]=await q('SELECT af.filename,af.mime_type,af.data FROM assignment_files af JOIN assignments a ON a.id=af.assignment_id WHERE af.id=? AND a.class_name=\'B4\' LIMIT 1',[id]);if(!rows[0])return res.status(404).end();res.setHeader('Content-Type',rows[0].mime_type);res.setHeader('Content-Disposition','inline; filename*=UTF-8\'\''+encodeURIComponent(rows[0].filename));res.send(rows[0].data)});
app.post('/api/assignments/:id/submission', requireAuth, submissionUpload.single('file'), async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id)||!req.file)return res.status(400).json({error:'A file is required'});try{const [a]=await q("SELECT id,status,DATE_FORMAT(due_at,'%Y-%m-%d %H:%i:%s') due_at FROM assignments WHERE id=? AND class_name='B4' LIMIT 1",[id]);if(!a[0])return res.status(404).json({error:'Assignment not found'});if(a[0].status!=='OPEN')return res.status(400).json({error:'This assignment is not open'});if(a[0].due_at&&cairoEpoch(a[0].due_at)<=Date.now())return res.status(400).json({error:'The assignment deadline has passed'});const [existing]=await q('SELECT id FROM assignment_submissions WHERE assignment_id=? AND user_id=? LIMIT 1',[id,req.session.userId]);let submissionId;if(existing[0]){submissionId=existing[0].id;await q('UPDATE assignment_submissions SET status=\'SUBMITTED\',score=NULL,submitted_at=CURRENT_TIMESTAMP WHERE id=?',[submissionId]);await q('DELETE FROM assignment_submission_files WHERE submission_id=?',[submissionId])}else{const [r]=await q('INSERT INTO assignment_submissions(assignment_id,user_id,status) VALUES(?,?,\'SUBMITTED\')',[id,req.session.userId]);submissionId=r.insertId}await q('INSERT INTO assignment_submission_files(submission_id,filename,mime_type,data) VALUES(?,?,?,?)',[submissionId,req.file.originalname,req.file.mimetype||'application/octet-stream',req.file.buffer]);await audit(req,'ASSIGNMENT_SUBMITTED','assignment',id,{filename:req.file.originalname});const [owner]=await q('SELECT title FROM assignments WHERE id=? LIMIT 1',[id]);if(owner[0]){const [teachers]=await q("SELECT id FROM users WHERE status='ACTIVE' AND id<>? AND (role='TEACHER' OR is_super_admin=1)",[req.session.userId]);await notifyUsers(teachers.map(x=>x.id),{type:'assignment_submission',title:'Assignment Submission',body:((await userById(req.session.userId))?.display_name||'A student')+' submitted '+owner[0].title,entityId:id,url:'/?view=assignments&id='+id});}res.json({ok:true,submissionId})}catch(e){console.error('Assignment submission failed:',e);res.status(500).json({error:'Could not submit assignment'})}});
app.delete('/api/assignments/:id/submission',requireAuth,async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid assignment id'});try{const [rows]=await q('SELECT id FROM assignment_submissions WHERE assignment_id=? AND user_id=? LIMIT 1',[id,req.session.userId]);if(!rows[0])return res.status(404).json({error:'Submission not found'});await q('DELETE FROM assignment_submissions WHERE id=?',[rows[0].id]);await audit(req,'ASSIGNMENT_SUBMISSION_DELETED','assignment',id,null);res.json({ok:true})}catch(e){console.error('Assignment submission delete failed:',e);res.status(500).json({error:'Could not delete submission'})}});
app.get('/api/assignments/submissions/files/:id', requireAuth, async(req,res)=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).end();const [rows]=await q('SELECT sf.filename,sf.mime_type,sf.data FROM assignment_submission_files sf JOIN assignment_submissions s ON s.id=sf.submission_id JOIN assignments a ON a.id=s.assignment_id WHERE sf.submission_id=? AND a.class_name=\'B4\' AND s.user_id=? LIMIT 1',[id,req.session.userId]);if(!rows[0])return res.status(404).end();res.setHeader('Content-Type',rows[0].mime_type||'application/octet-stream');res.setHeader('Content-Disposition','inline; filename*=UTF-8\'\''+encodeURIComponent(rows[0].filename));res.send(rows[0].data)});


app.get('/api/admin/assignment-submissions', requirePermission('MANAGE_ASSIGNMENTS'), async(req,res)=>{
  try{
    const [actor]=await q('SELECT role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    const assignmentId=req.query.assignmentId?Number(req.query.assignmentId):null;
    const params=[];let where="a.class_name='B4'";
    if(Number.isSafeInteger(assignmentId)){where+=' AND a.id=?';params.push(assignmentId)}
    if(actor[0]?.role==='TEACHER'&&Number(actor[0]?.is_super_admin)!==1){where+=' AND a.created_by=?';params.push(req.session.userId)}
    const [submissions]=await q('SELECT s.id submission_id,s.assignment_id,s.submitted_at,s.status,s.score,a.title assignment_title,u.id user_id,u.display_name,st.student_code,sf.id file_id,sf.filename,sf.mime_type FROM assignment_submissions s JOIN assignments a ON a.id=s.assignment_id JOIN users u ON u.id=s.user_id LEFT JOIN students st ON st.id=u.student_id LEFT JOIN assignment_submission_files sf ON sf.submission_id=s.id WHERE '+where+' ORDER BY s.submitted_at DESC',params);
    res.json({submissions});
  }catch(e){console.error('Assignment submissions list failed:',e);res.status(500).json({error:'Could not load assignment submissions'})}
});
app.get('/api/admin/assignment-submissions/files/:id', requirePermission('MANAGE_ASSIGNMENTS'), async(req,res)=>{
  const id=Number(req.params.id);if(!Number.isSafeInteger(id))return res.status(400).end();
  try{
    const [actor]=await q('SELECT role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    const [rows]=await q("SELECT sf.filename,sf.mime_type,sf.data,a.created_by FROM assignment_submission_files sf JOIN assignment_submissions sub ON sub.id=sf.submission_id JOIN assignments a ON a.id=sub.assignment_id WHERE sf.id=? AND a.class_name='B4' LIMIT 1",[id]);
    if(!rows[0])return res.status(404).end();
    if(actor[0]?.role==='TEACHER'&&Number(actor[0]?.is_super_admin)!==1&&Number(rows[0].created_by)!==Number(req.session.userId))return res.status(403).json({error:'Permission denied'});
    res.setHeader('Content-Type',rows[0].mime_type||'application/octet-stream');
    res.setHeader('Content-Disposition','inline; filename="'+encodeURIComponent(rows[0].filename)+'"');
    res.send(rows[0].data);
  }catch(e){console.error('Assignment submission file failed:',e);res.status(500).end()}
});
app.post('/api/announcements/:id/comments',requireAuth,async(req,res)=>{
  try{
    const raw=Number(req.params.id);if(!Number.isSafeInteger(raw)||raw===0)return res.status(400).json({error:'Invalid announcement'});
    const body=String(req.body?.body||'').trim();if(!body||body.length>2000)return res.status(400).json({error:'Comment must be 1–2000 characters'});
    const ref=(raw<0?'CLASSROOM:':'B4:')+Math.abs(raw);
    if(raw<0){const [rows]=await q('SELECT id FROM b4_classroom_announcements WHERE id=? AND course_id=? LIMIT 1',[Math.abs(raw),CLASSROOM_COURSE_ID]);if(!rows.length)return res.status(404).json({error:'Announcement not found'});}
    else{const [rows]=await q("SELECT id FROM announcements WHERE id=? AND class_name='B4' LIMIT 1",[raw]);if(!rows.length)return res.status(404).json({error:'Announcement not found'});}
    const [r]=await q('INSERT INTO b4_announcement_comments(announcement_ref,user_id,body) VALUES(?,?,?)',[ref,req.session.userId,body]);
    const [rows]=await q("SELECT c.id,c.announcement_ref,c.body,c.created_at,c.user_id,COALESCE(u.display_name,u.official_name,'B4 User') author_name FROM b4_announcement_comments c JOIN users u ON u.id=c.user_id WHERE c.id=? LIMIT 1",[r.insertId]);
    pushGlobalEvent('data-changed',{type:'announcement-comment',announcementId:raw});
    res.json({ok:true,comment:rows[0]});
  }catch(e){console.error('Announcement comment failed:',e);res.status(500).json({error:'Could not post comment'});}
});
app.patch('/api/announcements/comments/:commentId',requireAuth,async(req,res)=>{
  try{
    const id=Number(req.params.commentId),body=String(req.body?.body||'').trim();
    if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid comment'});
    if(!body||body.length>2000)return res.status(400).json({error:'Comment must be 1–2000 characters'});
    const [r]=await q('UPDATE b4_announcement_comments SET body=? WHERE id=? AND user_id=?',[body,id,req.session.userId]);
    if(!r.affectedRows)return res.status(404).json({error:'Comment not found or not yours'});
    const [rows]=await q("SELECT c.id,c.announcement_ref,c.body,c.created_at,c.user_id,COALESCE(u.display_name,u.official_name,'B4 User') author_name FROM b4_announcement_comments c JOIN users u ON u.id=c.user_id WHERE c.id=? LIMIT 1",[id]);
    pushGlobalEvent('data-changed',{type:'announcement-comment-updated'});
    res.json({ok:true,comment:rows[0]});
  }catch(e){console.error('Announcement comment update failed:',e);res.status(500).json({error:'Could not update comment'});}
});
app.delete('/api/announcements/comments/:commentId',requireAuth,async(req,res)=>{
  try{
    const id=Number(req.params.commentId);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid comment'});
    const [r]=await q('DELETE FROM b4_announcement_comments WHERE id=? AND user_id=?',[id,req.session.userId]);
    if(!r.affectedRows)return res.status(404).json({error:'Comment not found or not yours'});
    pushGlobalEvent('data-changed',{type:'announcement-comment-deleted'});
    res.json({ok:true});
  }catch(e){console.error('Announcement comment delete failed:',e);res.status(500).json({error:'Could not delete comment'});}
});
app.post('/api/admin/announcements', requirePermission('MANAGE_ANNOUNCEMENTS'), async (req,res) => {
  const {title,body,category='General'} = req.body || {};
  if(!title?.trim() || !body?.trim()) return res.status(400).json({error:'Title and body are required'});
  const [r]=await q(`INSERT INTO announcements(title,body,category,class_name,created_by) VALUES(?,?,?,'B4',?)`,
    [title.trim(),body.trim(),category.trim(),req.session.userId]);
  await audit(req,'ANNOUNCEMENT_CREATED','announcement',r.insertId,{title:title.trim()});await notifyClassExcept(req.session.userId,{type:'announcement',title:'New Announcement',body:title.trim(),entityId:r.insertId,url:'/?view=announcements'});
  res.json({ok:true,id:r.insertId});
});

app.patch('/api/admin/assignments/:id',requirePermission('MANAGE_ASSIGNMENTS'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'assignments',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const {title,description='',subjectId=null,dueAt=null,status='OPEN'}=req.body||{};const startMs=Date.now(),dueMs=cairoEpoch(dueAt);if(dueAt&&!Number.isFinite(dueMs))return res.status(400).json({error:'Invalid deadline'});if(dueMs!==null&&dueMs<=startMs)return res.status(400).json({error:'Deadline must be after the current time'});const [r]=await q("UPDATE assignments SET title=?,description=?,subject_id=?,due_at=?,timer_started_ms=?,due_at_ms=?,timer_started_at=CURRENT_TIMESTAMP,status=? WHERE id=? AND class_name='B4'",[String(title||'').trim(),String(description||'').trim(),subjectId||null,dueAt||null,startMs,dueMs,['OPEN','DONE','CLOSED'].includes(status)?status:'OPEN',id]);if(!r.affectedRows)return res.status(404).json({error:'Assignment not found'});await audit(req,'ASSIGNMENT_UPDATED','assignment',id);res.json({ok:true});});
app.delete('/api/admin/assignments/:id',requirePermission('MANAGE_ASSIGNMENTS'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'assignments',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const [r]=await q("DELETE FROM assignments WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Assignment not found'});await audit(req,'ASSIGNMENT_DELETED','assignment',id);res.json({ok:true});});
app.patch('/api/admin/resources/:id',requirePermission('MANAGE_RESOURCES'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'resources',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const {title,description='',url='',subjectId=null}=req.body||{};const [r]=await q("UPDATE resources SET title=?,description=?,url=?,subject_id=? WHERE id=? AND class_name='B4'",[String(title||'').trim(),String(description||'').trim(),String(url||'').trim()||null,subjectId||null,id]);if(!r.affectedRows)return res.status(404).json({error:'Resource not found'});await audit(req,'RESOURCE_UPDATED','resource',id);res.json({ok:true});});
app.delete('/api/admin/resources/:id',requirePermission('MANAGE_RESOURCES'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'resources',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const [r]=await q("DELETE FROM resources WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Resource not found'});await audit(req,'RESOURCE_DELETED','resource',id);res.json({ok:true});});
app.patch('/api/admin/exams/:id',requirePermission('MANAGE_EXAMS'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'exams',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const {title,description='',subjectId=null,startsAt=null,endsAt=null,durationMinutes=null,questions=[]}=req.body||{};if(!title?.trim()||!Array.isArray(questions)||!questions.length)return res.status(400).json({error:'Exam title and questions are required'});if(startsAt&&endsAt&&new Date(endsAt)<=new Date(startsAt))return res.status(400).json({error:'Deadline must be after start time'});const conn=await pool.getConnection();try{await conn.beginTransaction();const startMs=Date.now(),endMs=cairoEpoch(endsAt);if(endsAt&&!Number.isFinite(endMs))throw new Error('Invalid deadline');if(endMs!==null&&endMs<=startMs)throw new Error('Deadline must be after the current time');const [r]=await conn.execute("UPDATE exams SET title=?,description=?,subject_id=?,starts_at=?,ends_at=?,timer_started_ms=?,ends_at_ms=?,timer_started_at=CURRENT_TIMESTAMP,duration_minutes=? WHERE id=? AND class_name='B4'",[title.trim(),String(description||'').trim(),subjectId||null,startsAt||null,endsAt||null,startMs,endMs,durationMinutes?Number(durationMinutes):null,id]);if(!r.affectedRows)throw new Error('Exam not found');const [existingRows]=await conn.execute('SELECT id FROM exam_questions WHERE exam_id=?',[id]);const existingIds=new Set(existingRows.map(row=>Number(row.id)));const submittedIds=new Set();let inserted=0;for(let i=0;i<questions.length;i++){const qn=questions[i],text=String(qn.questionText||'').trim();if(!text)continue;const type=['MCQ','TRUE_FALSE','SHORT','LONG'].includes(qn.questionType)?qn.questionType:'MCQ';const opts=type==='MCQ'?(Array.isArray(qn.options)?qn.options.map(v=>String(v||'').trim()).filter(Boolean).slice(0,8):[]):null;if(type==='MCQ'&&(!opts||opts.length<2))throw new Error('MCQ needs at least two options');const rawCorrect=String(qn.correctAnswer??'').trim().toUpperCase();const correct=type==='MCQ'?String(qn.correctAnswer||'').trim():(type==='TRUE_FALSE'?rawCorrect:null);if(type==='TRUE_FALSE'&&!['TRUE','FALSE'].includes(correct))throw new Error('True/False questions must have TRUE or FALSE as the correct answer');if(type==='MCQ'&&!opts.includes(correct))throw new Error('Correct answer must be one of the MCQ options');const values=[text,type,opts?JSON.stringify(opts):null,correct,Math.max(.5,Number(qn.points)||1),inserted++];const questionId=Number(qn.id||0);if(questionId){if(!existingIds.has(questionId)||submittedIds.has(questionId))throw new Error('Invalid or duplicate question id. Reload the exam and try again.');submittedIds.add(questionId);await conn.execute('UPDATE exam_questions SET question_text=?,question_type=?,options_json=?,correct_answer=?,points=?,sort_order=? WHERE id=? AND exam_id=?',[...values,questionId,id]);}else{const [created]=await conn.execute('INSERT INTO exam_questions(exam_id,question_text,question_type,options_json,correct_answer,points,sort_order) VALUES(?,?,?,?,?,?,?)',[id,...values]);submittedIds.add(Number(created.insertId));}}if(!inserted)throw new Error('Add at least one valid question');const removedIds=[...existingIds].filter(questionId=>!submittedIds.has(questionId));if(removedIds.length){const placeholders=removedIds.map(()=>'?').join(',');const [answered]=await conn.execute('SELECT DISTINCT question_id FROM exam_answers WHERE question_id IN ('+placeholders+')',[...removedIds]);if(answered.length)throw new Error('Some removed questions already have student answers. Keep those questions in the exam to preserve submissions.');await conn.execute('DELETE FROM exam_questions WHERE exam_id=? AND id IN ('+placeholders+')',[id,...removedIds]);}
const [regradeResult]=await conn.execute(`
  UPDATE exam_answers ea
  JOIN exam_questions qn ON qn.id=ea.question_id
  JOIN exam_attempts a ON a.id=ea.attempt_id
  SET ea.is_correct=CASE
        WHEN TRIM(COALESCE(ea.answer_text,''))<>'' AND LOWER(TRIM(ea.answer_text))=LOWER(TRIM(COALESCE(qn.correct_answer,''))) THEN 1
        ELSE 0
      END,
      ea.points_awarded=CASE
        WHEN TRIM(COALESCE(ea.answer_text,''))<>'' AND LOWER(TRIM(ea.answer_text))=LOWER(TRIM(COALESCE(qn.correct_answer,''))) THEN qn.points
        ELSE 0
      END
  WHERE a.exam_id=? AND a.status='SUBMITTED' AND qn.question_type IN ('MCQ','TRUE_FALSE')
`,[id]);
const [scoreUpdate]=await conn.execute(`
  UPDATE exam_attempts a
  JOIN (
    SELECT a2.id AS attempt_id,
      COALESCE(SUM(CASE WHEN ea.is_correct=1 THEN qn.points ELSE 0 END),0) AS recalculated_score
    FROM exam_attempts a2
    LEFT JOIN exam_questions qn ON qn.exam_id=a2.exam_id
    LEFT JOIN exam_answers ea ON ea.attempt_id=a2.id AND ea.question_id=qn.id
    WHERE a2.exam_id=? AND a2.status='SUBMITTED'
    GROUP BY a2.id
  ) totals ON totals.attempt_id=a.id
  SET a.score=totals.recalculated_score
  WHERE a.exam_id=? AND a.status='SUBMITTED'
`,[id,id]);
const [regradedRows]=await conn.execute("SELECT COUNT(*) AS count FROM exam_attempts WHERE exam_id=? AND status='SUBMITTED'",[id]);
const regradedAttempts=Number(regradedRows[0]?.count||0);
await conn.commit();await audit(req,'EXAM_UPDATED','exam',id,{regradedAttempts,autoAnswersUpdated:Number(regradeResult.affectedRows||0)});pushGlobalEvent('data-changed',{path:'/api/admin/exams/'+id,method:'PATCH',examId:id,regradedAttempts});res.json({ok:true,regradedAttempts,autoAnswersUpdated:Number(regradeResult.affectedRows||0)});}catch(e){await conn.rollback();res.status(400).json({error:e.message})}finally{conn.release()}});
app.delete('/api/admin/exams/:id',requirePermission('MANAGE_EXAMS'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'exams',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const [r]=await q("DELETE FROM exams WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Exam not found'});await audit(req,'EXAM_DELETED','exam',id);pushGlobalEvent('data-changed',{path:'/api/admin/exams/'+id,method:'DELETE',examId:id});res.json({ok:true});});
app.patch('/api/admin/announcements/:id',requirePermission('MANAGE_ANNOUNCEMENTS'),async(req,res)=>{const id=Number(req.params.id),{title,body,category='General'}=req.body||{};const [r]=await q("UPDATE announcements SET title=?,body=?,category=? WHERE id=? AND class_name='B4'",[String(title||'').trim(),String(body||'').trim(),String(category||'General').trim(),id]);if(!r.affectedRows)return res.status(404).json({error:'Announcement not found'});await audit(req,'ANNOUNCEMENT_UPDATED','announcement',id);res.json({ok:true});});
app.delete('/api/admin/announcements/:id',requirePermission('MANAGE_ANNOUNCEMENTS'),async(req,res)=>{const id=Number(req.params.id),[r]=await q("DELETE FROM announcements WHERE id=? AND class_name='B4'",[id]);if(!r.affectedRows)return res.status(404).json({error:'Announcement not found'});await audit(req,'ANNOUNCEMENT_DELETED','announcement',id);res.json({ok:true});});
app.put('/api/admin/schedule',requirePermission('MANAGE_SCHEDULE'),async(req,res)=>{const rows=Array.isArray(req.body?.schedule)?req.body.schedule:[],conn=await pool.getConnection();try{await conn.beginTransaction();await conn.execute("DELETE FROM schedule WHERE class_name='B4'");for(const [i,row] of rows.entries())await conn.execute("INSERT INTO schedule(class_name,day_order,day_name,p1,p2,p3,p4,p5,p6,p7,p8) VALUES('B4',?,?,?,?,?,?,?,?,?,?)",[i+1,String(row.day_name||'Day '+(i+1)),...Array.from({length:8},(_,n)=>String(row['p'+(n+1)]||''))]);await conn.commit();await audit(req,'SCHEDULE_UPDATED','schedule',null,{rows:rows.length});res.json({ok:true});}catch(e){await conn.rollback();res.status(400).json({error:e.message})}finally{conn.release()}});
app.get('/api/admin/visitors',requirePermission('VIEW_LOGS'),async(req,res)=>{
  try{
    const [adminRows]=await q('SELECT is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    if(Number(adminRows[0]?.is_super_admin)!==1)return res.status(403).json({error:'Super Admin access required'});
    const [visitors]=await q(`SELECT v.id,v.ip_address,v.user_agent,v.browser,v.operating_system,v.device_type,v.device_info,v.screen_resolution,v.language,v.timezone,v.referrer,v.cookies_enabled,v.platform,v.hardware_concurrency,v.device_memory,v.touch_points,v.first_seen,v.last_seen,u.display_name account_name,u.official_name,la.provider_email google_email
      FROM b4_visitors v LEFT JOIN users u ON u.id=v.user_id
      LEFT JOIN linked_accounts la ON la.user_id=v.user_id AND la.provider='GOOGLE'
      ORDER BY v.last_seen DESC LIMIT 1000`);
    res.setHeader('Cache-Control','private, no-store');
    res.json({visitors});
  }catch(e){console.error('Visitors list failed:',e.message);res.status(500).json({error:'Could not load visitors'});}
});
app.get('/api/admin/logs',requirePermission('VIEW_LOGS'),async(req,res)=>{const [activity]=await q('SELECT l.id,l.actor_user_id,l.action,l.entity_type,l.entity_id,l.details,l.created_at,u.display_name actor_name FROM activity_logs l LEFT JOIN users u ON u.id=l.actor_user_id ORDER BY l.created_at DESC LIMIT 500');const [security]=await q('SELECT l.id,l.actor_user_id,l.action,l.details,l.created_at,u.display_name actor_name FROM security_logs l LEFT JOIN users u ON u.id=l.actor_user_id ORDER BY l.created_at DESC LIMIT 500');res.json({activity,security});});
app.get('/api/teacher/exam-logs',requirePermission('MANAGE_EXAMS'),async(req,res)=>{try{const [actor]=await q('SELECT role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);const isSuper=Number(actor[0]?.is_super_admin)===1;if(actor[0]?.role!=='TEACHER'&&!isSuper)return res.status(403).json({error:'Teacher access required'});const where=isSuper?'(l.action LIKE \'EXAM\\_%\' OR l.entity_type IN (\'exam\',\'exam_attempt\',\'exam_submission\'))':'((l.action LIKE \'EXAM\\_%\' OR l.entity_type IN (\'exam\',\'exam_attempt\',\'exam_submission\')) AND l.entity_id IN (SELECT e.id FROM exams e WHERE e.created_by=?))';const args=isSuper?[]:[req.session.userId];const [activity]=await q('SELECT l.id,l.actor_user_id,l.action,l.entity_type,l.entity_id,l.details,l.created_at,u.display_name actor_name FROM activity_logs l LEFT JOIN users u ON u.id=l.actor_user_id WHERE '+where+' ORDER BY l.created_at DESC LIMIT 500',args);res.setHeader('Cache-Control','private, no-store');res.json({activity,security:[]});}catch(e){console.error('Teacher exam logs failed:',e);res.status(500).json({error:'Could not load exam logs'});}});
app.get('/api/exams/:id/edit',requirePermission('MANAGE_EXAMS'),async(req,res)=>{const id=Number(req.params.id);try{await assertTeacherOwner(req,'exams',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const [rows]=await q("SELECT id,title,description,subject_id,starts_at,ends_at,duration_minutes,status,created_by FROM exams WHERE id=? AND class_name='B4' LIMIT 1",[id]);if(!rows[0])return res.status(404).json({error:'Exam not found'});const [questions]=await q('SELECT id,question_text,question_type,options_json,correct_answer,points,sort_order FROM exam_questions WHERE exam_id=? ORDER BY sort_order',[id]);res.json({exam:rows[0],questions:questions.map(x=>({...x,options_json:typeof x.options_json==='string'?(JSON.parse(x.options_json||'[]')):(x.options_json||[])}))});});
app.post('/api/admin/exams/:examId/submissions/:attemptId/unlock',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const examId=Number(req.params.examId),attemptId=Number(req.params.attemptId);
  if(!Number.isSafeInteger(examId)||!Number.isSafeInteger(attemptId))return res.status(400).json({error:'Invalid submission'});
  const [grader]=await q('SELECT role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
  if(grader[0]?.role!=='TEACHER'&&Number(grader[0]?.is_super_admin)!==1)return res.status(403).json({error:'Only Teachers can unlock exams'});
  try{await assertTeacherOwner(req,'exams',examId)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}
  const conn=await pool.getConnection();
  let userId=null,remainingMs=null;
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute(`
      SELECT a.id,a.user_id,a.status,a.started_at,a.paused_remaining_ms,
             e.duration_minutes,e.ends_at
      FROM exam_attempts a JOIN exams e ON e.id=a.exam_id
      WHERE a.id=? AND a.exam_id=? LIMIT 1 FOR UPDATE
    `,[attemptId,examId]);
    const attempt=rows[0];
    if(!attempt){await conn.rollback();return res.status(404).json({error:'Submission not found'});}
    if(attempt.status!=='LOCKED'){await conn.rollback();return res.status(400).json({error:'This attempt is not locked'});}
    userId=attempt.user_id;
    const durationMs=Number(attempt.duration_minutes||0)*60000;
    if(durationMs>0){
      if(attempt.paused_remaining_ms!==null&&attempt.paused_remaining_ms!==undefined){
        remainingMs=Math.max(0,Number(attempt.paused_remaining_ms)||0);
      }else{
        const started=new Date(attempt.started_at).getTime();
        remainingMs=Math.max(0,durationMs-(Date.now()-started));
      }
      const elapsedUs=Math.max(0,Math.round((durationMs-remainingMs)*1000));
      await conn.execute(`
        UPDATE exam_attempts
        SET status='STARTED',lock_reason=NULL,
            started_at=DATE_SUB(NOW(),INTERVAL ? MICROSECOND),
            paused_remaining_ms=NULL
        WHERE id=? AND exam_id=? AND status='LOCKED'
      `,[elapsedUs,attemptId,examId]);
    }else{
      await conn.execute("UPDATE exam_attempts SET status='STARTED',lock_reason=NULL,paused_remaining_ms=NULL WHERE id=? AND exam_id=? AND status='LOCKED'",[attemptId,examId]);
    }
    await conn.commit();
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Exam unlock failed:',e);
    return res.status(500).json({error:'Could not unlock this exam attempt'});
  }finally{conn.release();}
  const finalization=await gradeAndMaybeFinalizeExamAttempt(attemptId,false);
  const status=finalization?.status||'STARTED';
  await audit(req,'EXAM_UNLOCKED','exam',examId,{attemptId,userId,remainingMs});
  pushGlobalEvent('data-changed',{path:'/api/admin/exams/'+examId+'/submissions/'+attemptId+'/unlock',method:'POST',examId,attemptId,userId});
  if(status==='STARTED')pushUserEvent(userId,'exam-unlocked',{examId,attemptId,status:'STARTED',remainingMs});
  res.json({ok:true,status,remainingMs});
});

app.get('/api/admin/exams/:id/submissions/:attemptId',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const examId=Number(req.params.id),attemptId=Number(req.params.attemptId);
  if(!Number.isSafeInteger(examId)||!Number.isSafeInteger(attemptId)) return res.status(400).json({error:'Invalid submission'});
  try{await assertTeacherOwner(req,'exams',examId)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}
  const [attemptRows]=await q(`SELECT a.id,a.exam_id,a.user_id,a.status,a.score,a.started_at,a.submitted_at,u.display_name,u.official_name,e.title,e.subject_id
    FROM exam_attempts a JOIN users u ON u.id=a.user_id JOIN exams e ON e.id=a.exam_id WHERE a.id=? AND a.exam_id=? LIMIT 1`,[attemptId,examId]);
  if(!attemptRows[0]) return res.status(404).json({error:'Submission not found'});
  const [securityCount]=await q("SELECT COUNT(*) screenshot_attempts FROM exam_security_events WHERE attempt_id=? AND event_type IN ('SCREENSHOT_ATTEMPT','SCREENSHOT_KEY_DETECTED')",[attemptId]);
  attemptRows[0].screenshot_attempts=Number(securityCount[0]?.screenshot_attempts||0);
  const [securityEvents]=await q('SELECT event_type,source,created_at FROM exam_security_events WHERE attempt_id=? ORDER BY created_at DESC,id DESC',[attemptId]);
  const [questions]=await q(`SELECT q.id,q.question_text,q.question_type,q.options_json,q.correct_answer,q.correct_answer AS auto_correct_answer,q.points, ans.answer_text,ans.is_correct,ans.points_awarded,ans.teacher_correct_answer,ans.image_size_bytes, CASE WHEN ans.is_correct IS NULL THEN 0 ELSE 1 END AS graded FROM exam_questions q
    LEFT JOIN exam_answers ans ON ans.question_id=q.id AND ans.attempt_id=?
    WHERE q.exam_id=? ORDER BY q.sort_order`,[attemptId,examId]);
  const total=questions.reduce((n,x)=>n+Number(x.points||0),0);
  const currentScore=questions.reduce((n,x)=>n+(x.is_correct===1||x.is_correct===true?Number(x.points||0):0),0);
  attemptRows[0].score=currentScore;
  res.json({attempt:attemptRows[0],total,percent:total?Math.round(currentScore/total*100):0,securityEvents,
    questions:questions.map(x=>({...x,options_json:typeof x.options_json==='string'?(JSON.parse(x.options_json||'[]')):(x.options_json||[])}))});
});

app.patch('/api/admin/exams/:examId/submissions/:attemptId/questions/:questionId',requirePermission('MANAGE_EXAMS'),async(req,res)=>{const examId=Number(req.params.examId),attemptId=Number(req.params.attemptId),questionId=Number(req.params.questionId);if(![examId,attemptId,questionId].every(Number.isSafeInteger))return res.status(400).json({error:'Invalid grading request'});const [graderRows]=await q('SELECT role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);if(graderRows[0]?.role!=='TEACHER'&&Number(graderRows[0]?.is_super_admin)!==1)return res.status(403).json({error:'Only Teachers can grade submissions'});try{await assertTeacherOwner(req,'exams',examId)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}const correct=!!req.body?.correct,correctAnswer=String(req.body?.correctAnswer||'').trim();const [rows]=await q('SELECT q.id,q.question_type,q.points,ea.id answer_id FROM exam_questions q LEFT JOIN exam_answers ea ON ea.question_id=q.id AND ea.attempt_id=? WHERE q.id=? AND q.exam_id=? LIMIT 1',[attemptId,questionId,examId]);const qn=rows[0];if(!qn)return res.status(404).json({error:'Question answer not found'});if(!['SHORT','LONG'].includes(qn.question_type))return res.status(400).json({error:'Only Short and Long answers can be manually graded'});if(!qn.answer_id)return res.status(404).json({error:'Student did not submit an answer'});if(!correct&&!correctAnswer)return res.status(400).json({error:'Please enter the correct answer'});const savedTeacherAnswer=correct?(correctAnswer||String((await q('SELECT answer_text FROM exam_answers WHERE id=? LIMIT 1',[qn.answer_id]))[0][0]?.answer_text||'Correct')):correctAnswer;
await q('UPDATE exam_answers SET is_correct=?,points_awarded=?,teacher_correct_answer=? WHERE id=?',[correct?1:0,correct?Number(qn.points):0,savedTeacherAnswer||null,qn.answer_id]);
const [savedGradeRows]=await q('SELECT is_correct,points_awarded,teacher_correct_answer FROM exam_answers WHERE id=? LIMIT 1',[qn.answer_id]);
if(!savedGradeRows[0] || savedGradeRows[0].is_correct===null)return res.status(500).json({error:'The teacher grade was not saved'});
const [scoreRows]=await q("SELECT COALESCE(SUM(CASE WHEN ea.is_correct=1 THEN q.points ELSE 0 END),0) score,COALESCE(SUM(q.points),0) total FROM exam_questions q LEFT JOIN exam_answers ea ON ea.question_id=q.id AND ea.attempt_id=? WHERE q.exam_id=?",[attemptId,examId]);const score=Number(scoreRows[0]?.score||0),total=Number(scoreRows[0]?.total||0),percent=total?Math.round(score/total*100):0;await q('UPDATE exam_attempts SET score=? WHERE id=?',[score,attemptId]);await audit(req,'EXAM_ANSWER_GRADED','exam',examId,{attemptId,questionId,correct,score,total,percent});
const [attemptOwner]=await q('SELECT user_id FROM exam_attempts WHERE id=? LIMIT 1',[attemptId]);
if(attemptOwner[0]?.user_id) await createNotification(attemptOwner[0].user_id,{type:'exam_result',title:'Exam Result Updated',body:'Your exam score was updated to '+percent+'%.',entityId:examId,url:'/?view=exams&id='+examId});
res.json({ok:true,correct,correctAnswer:savedGradeRows[0].teacher_correct_answer||null,score,total,percent,graded:true});});

app.get('/api/exams/:id/result',requireAuth,async(req,res)=>{const id=Number(req.params.id),[r]=await q('SELECT a.id,a.status,a.score,a.started_at,a.submitted_at,e.title,e.ends_at,e.duration_minutes FROM exam_attempts a JOIN exams e ON e.id=a.exam_id WHERE a.exam_id=? AND a.user_id=? LIMIT 1',[id,req.session.userId]);if(!r[0])return res.status(404).json({error:'No exam submission yet'});const [tot]=await q("SELECT COALESCE(SUM(q.points),0) total,COALESCE(SUM(CASE WHEN a.is_correct=1 THEN q.points ELSE 0 END),0) score FROM exam_questions q LEFT JOIN exam_answers a ON a.question_id=q.id AND a.attempt_id=? WHERE q.exam_id=?",[r[0].id,id]);const total=Number(tot[0]?.total||0),score=Number(tot[0]?.score||0);r[0].score=score;res.json({attempt:r[0],percent:total?Math.round(score/total*100):0,total});});

app.delete('/api/admin/exams/:examId/submissions/:attemptId',requireAuth,async(req,res)=>{
  const examId=Number(req.params.examId),attemptId=Number(req.params.attemptId);
  if(!Number.isSafeInteger(examId)||!Number.isSafeInteger(attemptId))return res.status(400).json({error:'Invalid submission'});
  const [actor]=await q('SELECT is_super_admin FROM users WHERE id=? AND status=\'ACTIVE\' LIMIT 1',[req.session.userId]);
  if(Number(actor[0]?.is_super_admin)!==1)return res.status(403).json({error:'Only Super Admin can delete exam submissions'});
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute('SELECT id,user_id,status FROM exam_attempts WHERE id=? AND exam_id=? LIMIT 1 FOR UPDATE',[attemptId,examId]);
    if(!rows[0]){await conn.rollback();return res.status(404).json({error:'Submission not found'});}
    await conn.execute('DELETE FROM exam_attempts WHERE id=? AND exam_id=?',[attemptId,examId]);
    await conn.commit();
    await audit(req,'EXAM_SUBMISSION_DELETED','exam',examId,{attemptId,userId:rows[0].user_id,status:rows[0].status});
    pushGlobalEvent('data-changed',{path:'/api/admin/exams/'+examId+'/submissions/'+attemptId,method:'DELETE',examId,attemptId});
    res.json({ok:true});
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Exam submission deletion failed:',e);
    res.status(500).json({error:'Could not delete this exam submission'});
  }finally{conn.release();}
});

app.get('/api/admin/exams/:id/submissions',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)) return res.status(400).json({error:'Invalid exam id'});
  try{await assertTeacherOwner(req,'exams',id)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}
  const [rows]=await q(`SELECT a.id,a.user_id,a.status,a.score,a.started_at,a.submitted_at,u.display_name,u.official_name,
    COALESCE((SELECT SUM(q.points) FROM exam_questions q WHERE q.exam_id=a.exam_id),0) total,
    COALESCE((SELECT SUM(CASE WHEN ea.is_correct=1 THEN q.points ELSE 0 END) FROM exam_questions q LEFT JOIN exam_answers ea ON ea.question_id=q.id AND ea.attempt_id=a.id WHERE q.exam_id=a.exam_id),0) score,
    (SELECT COUNT(*) FROM exam_questions q LEFT JOIN exam_answers ea ON ea.question_id=q.id AND ea.attempt_id=a.id WHERE q.exam_id=a.exam_id AND ea.is_correct=1) correct_questions,
    (SELECT COUNT(*) FROM exam_questions q WHERE q.exam_id=a.exam_id) total_questions,
    (SELECT COUNT(*) FROM exam_security_events se WHERE se.attempt_id=a.id AND se.event_type IN ('SCREENSHOT_ATTEMPT','SCREENSHOT_KEY_DETECTED')) screenshot_attempts,
    (SELECT COUNT(*) FROM exam_security_events se WHERE se.attempt_id=a.id) security_event_count
    FROM exam_attempts a JOIN users u ON u.id=a.user_id WHERE a.exam_id=? ORDER BY a.submitted_at DESC,a.started_at DESC`,[id]);
  res.json({submissions:rows.map(x=>({...x,percent:Number(x.total)?Math.round(Number(x.score||0)/Number(x.total)*100):0,points_percent:Number(x.total)?Math.round(Number(x.score||0)/Number(x.total)*100):0,correct_percent:Number(x.total_questions)?Math.round(Number(x.correct_questions||0)/Number(x.total_questions)*100):0}))});
});

app.get('/api/chat/stream',requireAuth,async(req,res)=>{
  res.status(200).set({'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});
  res.flushHeaders?.();
  const client={res,userId:req.session.userId};
  chatStreams.add(client);
  res.write(': connected\n\n');
  const cleanup=()=>chatStreams.delete(client);
  res.on('close',cleanup);
  res.on('error',cleanup);
});

app.get('/api/profile/live',requireAuth,async(req,res)=>{
  const [users]=await q('SELECT id,avatar_url,display_name,student_id,teacher_id FROM users WHERE status=\'ACTIVE\'');
  res.json({users});
});

app.get('/api/chat/messages',requireAuth,async(req,res)=>{
  const [rows]=await q(`SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name
    FROM chat_messages m LEFT JOIN users u ON u.id=m.user_id
    LEFT JOIN chat_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id
    WHERE m.deleted_at IS NULL ORDER BY m.created_at DESC LIMIT 100`);
  rows.reverse();
  const messages=await attachChatReceiptStats('class',rows);
  res.json({messages});
});

app.post('/api/chat/messages',requireAuth,async(req,res)=>{
  const body=String(req.body?.body||'').trim();
  const replyToId=req.body?.replyToId?Number(req.body.replyToId):null;
  if(!body||body.length>4000)return res.status(400).json({error:'Message is empty or too long'});
  if(replyToId){const [reply]=await q('SELECT id FROM chat_messages WHERE id=? AND deleted_at IS NULL LIMIT 1',[replyToId]);if(!reply[0])return res.status(400).json({error:'Reply target not found'});}
  const [r]=await q('INSERT INTO chat_messages(user_id,body,reply_to_id) VALUES(?,?,?)',[req.session.userId,body,replyToId||null]);
  const [rows]=await q(`SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name FROM chat_messages m JOIN users u ON u.id=m.user_id LEFT JOIN chat_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id WHERE m.id=?`,[r.insertId]);
  await seedChatReceipts('class',r.insertId,req.session.userId);
  const [receiptMessage]=await attachChatReceiptStats('class',[rows[0]]);
  if(replyToId){
    const [target]=await q('SELECT user_id FROM chat_messages WHERE id=? LIMIT 1',[replyToId]);
    if(target[0]?.user_id && Number(target[0].user_id)!==Number(req.session.userId)) await createNotification(target[0].user_id,{type:'class_chat_reply',title:'Reply to your message',body:(rows[0].display_name||'Someone')+': '+String(rows[0].body||'').slice(0,180),entityId:r.insertId,url:'/?view=chat'});
  }
  await notifyClassExcept(req.session.userId,{type:'class_chat_message',title:'New Class Chat Message',body:(rows[0].display_name||'Someone')+': '+String(rows[0].body||'').slice(0,180),entityId:r.insertId,url:'/?view=chat'});
  res.json({message:receiptMessage});
  pushChatEvent('chat',{type:'created',message:receiptMessage});
});
app.patch('/api/chat/messages/:id',requireAuth,async(req,res)=>{
  const id=Number(req.params.id),body=String(req.body?.body||'').trim();
  if(!Number.isSafeInteger(id)||!body||body.length>4000)return res.status(400).json({error:'Invalid message'});
  const [rows]=await q('SELECT id,user_id,body,deleted_at FROM chat_messages WHERE id=? LIMIT 1',[id]);const m=rows[0];
  if(!m)return res.status(404).json({error:'Message not found'});
  if(m.deleted_at)return res.status(400).json({error:'Deleted message cannot be edited'});
  const permissions=await getPermissionCodes(req.session.userId);
  const canEdit=Number(m.user_id)===Number(req.session.userId)||permissions.includes('MANAGE_CHAT');
  if(!canEdit)return res.status(403).json({error:'Permission denied'});
  if(body===m.body)return res.status(400).json({error:'No changes made'});
  await q('INSERT INTO chat_message_edits(message_id,editor_user_id,old_body,new_body) VALUES(?,?,?,?)',[id,req.session.userId,m.body,body]);
  await q('UPDATE chat_messages SET body=?,edited_at=NOW() WHERE id=?',[body,id]);
  await q('INSERT INTO activity_logs(actor_user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?)',[req.session.userId,'CHAT_MESSAGE_EDITED','chat_message',id,JSON.stringify({old_body:m.body,new_body:body})]);
  const [updated]=await q('SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name FROM chat_messages m JOIN users u ON u.id=m.user_id LEFT JOIN chat_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id WHERE m.id=?',[id]);
  const [updatedMessage]=await attachChatReceiptStats('class',[updated[0]]);
  res.json({message:updatedMessage});
  pushChatEvent('chat',{type:'updated',message:updatedMessage});
});
app.delete('/api/chat/messages/:id',requireAuth,async(req,res)=>{
  const id=Number(req.params.id);
  const [rows]=await q('SELECT m.id,m.user_id,m.body,m.created_at,m.deleted_at,u.display_name owner_name FROM chat_messages m LEFT JOIN users u ON u.id=m.user_id WHERE m.id=? LIMIT 1',[id]);const m=rows[0];
  if(!m)return res.status(404).json({error:'Message not found'});
  const permissions=await getPermissionCodes(req.session.userId);
  const canDelete=Number(m.user_id)===Number(req.session.userId)||permissions.includes('MANAGE_CHAT');
  if(!canDelete)return res.status(403).json({error:'Permission denied'});
  if(m.deleted_at)return res.json({ok:true});
  await q('UPDATE chat_messages SET deleted_at=NOW(),deleted_by=? WHERE id=?',[req.session.userId,id]);
  const [deleter]=await q('SELECT display_name,role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
  await audit(req,'CHAT_MESSAGE_DELETED','chat_message',id,{message_id:id,message_owner:m.owner_name||'Unknown',message_owner_user_id:m.user_id,message_content:m.body,created_at:m.created_at,deleted_at:new Date().toISOString(),deleted_by:deleter[0]?.display_name||'Unknown',deleted_by_user_id:req.session.userId,deleted_by_role:deleter[0]?.is_super_admin?'SUPER ADMIN':(deleter[0]?.role||'USER'),delete_type:Number(m.user_id)===Number(req.session.userId)?'OWNER':'ADMIN'});
  res.json({ok:true});
  pushChatEvent('chat',{type:'deleted',id});
});
app.get('/api/admin/chat/edit-logs',requirePermission('VIEW_LOGS'),async(req,res)=>{
  const [logs]=await q('SELECT e.id,e.message_id,e.old_body,e.new_body,e.created_at,u.display_name editor_name FROM chat_message_edits e LEFT JOIN users u ON u.id=e.editor_user_id ORDER BY e.created_at DESC LIMIT 200');
  res.json({logs});
});


async function updateChatReceipts(req,res,type){
  const ids=[...new Set((Array.isArray(req.body?.messageIds)?req.body.messageIds:[]).map(Number).filter(id=>Number.isSafeInteger(id)&&id>0))].slice(0,100);
  if(!ids.length)return res.json({receipts:[]});
  await ensureChatReceiptSchema();
  const read=!!req.body?.read;
  const marks=ids.map(()=>"?").join(",");
  await q("UPDATE b4_chat_receipts SET delivered_at=COALESCE(delivered_at,NOW()),read_at=IF(?,COALESCE(read_at,NOW()),read_at) WHERE chat_type=? AND user_id=? AND message_id IN ("+marks+")",[read?1:0,type,req.session.userId,...ids]);
  const [rows]=await q("SELECT message_id,COUNT(*) receipt_total,SUM(delivered_at IS NOT NULL) receipt_delivered,SUM(read_at IS NOT NULL) receipt_read FROM b4_chat_receipts WHERE chat_type=? AND message_id IN ("+marks+") GROUP BY message_id",[type,...ids]);
  const receipts=rows.map(r=>({id:Number(r.message_id),receipt_total:Number(r.receipt_total||0),receipt_delivered:Number(r.receipt_delivered||0),receipt_read:Number(r.receipt_read||0)}));
  for(const receipt of receipts){
    const payload={type:'receipts',message:{id:receipt.id,...receipt}};
    if(type==='teacher')pushTeacherChatEvent('teacher-chat',payload);else pushChatEvent('chat',payload);
  }
  res.json({receipts});
}
app.post('/api/chat/receipts',requireAuth,async(req,res)=>updateChatReceipts(req,res,'class'));
app.post('/api/teacher-chat/receipts',teacherOnly,async(req,res)=>updateChatReceipts(req,res,'teacher'));

app.post('/api/chat/typing',requireAuth,async(req,res)=>{const typing=!!req.body?.typing;if(typing)await q('INSERT INTO chat_typing(user_id,typing) VALUES(?,1) ON DUPLICATE KEY UPDATE typing=1,updated_at=CURRENT_TIMESTAMP',[req.session.userId]);else await q('DELETE FROM chat_typing WHERE user_id=?',[req.session.userId]);res.json({ok:true});});
app.get('/api/chat/typing',requireAuth,async(req,res)=>{await q('DELETE FROM chat_typing WHERE updated_at < (NOW() - INTERVAL 5 SECOND)');const [users]=await q("SELECT t.user_id,t.updated_at,u.display_name FROM chat_typing t JOIN users u ON u.id=t.user_id WHERE t.typing=1 AND u.status='ACTIVE' ORDER BY t.updated_at DESC");res.json({users});});
// If Groq hits its daily quota/rate limit, keep Gemini active until the next
// midnight in Cairo. The next day automatically starts with Groq again.
let groqFallbackUntil=0;
function nextCairoMidnightEpoch(){
  const now=new Date();
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const get=t=>parts.find(x=>x.type===t)?.value||'00';
  const nextDay=new Date(Date.UTC(Number(get('year')),Number(get('month'))-1,Number(get('day'))+1,0,0,0));
  // Convert Cairo midnight to UTC using the timezone offset valid at that date.
  const cairoParts=new Intl.DateTimeFormat('en-US',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(nextDay);
  const val=t=>Number(cairoParts.find(x=>x.type===t)?.value||0);
  const representedUtc=Date.UTC(val('year'),val('month')-1,val('day'),val('hour'),val('minute'),val('second'));
  return nextDay.getTime()-(representedUtc-nextDay.getTime());
}

let aiConversationSchemaReady=null;
async function ensureAiConversationSchema(){
 if(!aiConversationSchemaReady){
  aiConversationSchemaReady=(async()=>{
   await q(`CREATE TABLE IF NOT EXISTS b4_ai_conversations(
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,user_id BIGINT UNSIGNED NOT NULL,
    conversation_key VARCHAR(80) NOT NULL,title VARCHAR(220) NOT NULL DEFAULT 'AI conversation',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_b4_ai_conversation_user_key(user_id,conversation_key),
    INDEX idx_b4_ai_conversations_user_updated(user_id,updated_at),
    CONSTRAINT fk_b4_ai_conversation_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
   await q(`CREATE TABLE IF NOT EXISTS b4_ai_messages(
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,conversation_id BIGINT UNSIGNED NOT NULL,
    role ENUM('user','assistant') NOT NULL,content MEDIUMTEXT NOT NULL,
    provider VARCHAR(30) NULL,model VARCHAR(160) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_b4_ai_messages_conversation(conversation_id,created_at,id),
    CONSTRAINT fk_b4_ai_message_conversation FOREIGN KEY(conversation_id) REFERENCES b4_ai_conversations(id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
   await q(`CREATE TABLE IF NOT EXISTS b4_ai_preferences(
    user_id BIGINT UNSIGNED PRIMARY KEY,
    preferred_name VARCHAR(60) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_b4_ai_preferences_user FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);
  })().catch(error=>{aiConversationSchemaReady=null;throw error;});
 }
 return aiConversationSchemaReady;
}
app.post('/api/ai/import-legacy',requirePermission('USE_AI'),async(req,res)=>{
 try{
  const user=await userById(req.session.userId);
  if(!user||user.status!=='ACTIVE')return res.status(401).json({error:'Account is not active'});
  if(user.role!=='STUDENT'&&!Number(user.is_super_admin))return res.status(403).json({error:'AI is available to B4 students'});
  const conversationKey=String(req.body?.conversationId||'').trim();
  if(!/^[A-Za-z0-9_-]{12,80}$/.test(conversationKey))return res.status(400).json({error:'Invalid conversation ID'});
  const incoming=Array.isArray(req.body?.messages)?req.body.messages:[];
  const messages=incoming.map(item=>({role:item?.role==='assistant'?'assistant':'user',content:String(item?.content||'').trim().slice(0,4000)})).filter(item=>item.content);
  if(!messages.length)return res.json({ok:true,imported:0,skipped:true});
  await ensureAiConversationSchema();
  const [existing]=await q('SELECT id FROM b4_ai_conversations WHERE user_id=? AND conversation_key=? LIMIT 1',[req.session.userId,conversationKey]);
  let conversationId=Number(existing[0]?.id||0)||null;
  if(!conversationId){
   const firstUser=messages.find(item=>item.role==='user');
   const [created]=await q('INSERT INTO b4_ai_conversations(user_id,conversation_key,title) VALUES(?,?,?)',[req.session.userId,conversationKey,(firstUser?.content||'AI conversation').slice(0,180)]);
   conversationId=Number(created.insertId);
  }
  if(!conversationId)return res.status(500).json({error:'Could not create legacy conversation'});
  const [stored]=await q('SELECT id,role,content,created_at FROM b4_ai_messages WHERE conversation_id=? ORDER BY created_at ASC,id ASC',[conversationId]);
  let missing=messages;
  let firstStoredAt=null;
  if(stored.length){
   // The old browser history contains the full conversation; server-side rows
   // are normally its newest suffix. Find that suffix and import only its prefix.
   const first=stored[0];
   const matchIndex=messages.findIndex(item=>item.role===first.role&&item.content===String(first.content||''));
   if(matchIndex<0)return res.json({ok:true,imported:0,skipped:true,reason:'Could not safely match existing server history'});
   missing=messages.slice(0,matchIndex);
   firstStoredAt=first.created_at;
  }
  if(missing.length){
   for(let i=0;i<missing.length;i++){
    let createdAt=null;
    if(firstStoredAt){
     const base=new Date(firstStoredAt);
     if(Number.isFinite(base.getTime())){
      const earlier=new Date(base.getTime()-(missing.length-i)*1000);
      createdAt=earlier.toISOString().slice(0,19).replace('T',' ');
     }
    }
    if(createdAt)await q('INSERT INTO b4_ai_messages(conversation_id,role,content,provider,model,created_at) VALUES(?,?,?,NULL,NULL,?)',[conversationId,missing[i].role,missing[i].content,createdAt]);
    else await q('INSERT INTO b4_ai_messages(conversation_id,role,content,provider,model) VALUES(?,?,?,NULL,NULL)',[conversationId,missing[i].role,missing[i].content]);
   }
  }
  await q('UPDATE b4_ai_conversations SET title=IF(title=\'AI conversation\',?,title),updated_at=CURRENT_TIMESTAMP WHERE id=?',[(messages.find(item=>item.role==='user')?.content||'AI conversation').slice(0,180),conversationId]);
  res.set('Cache-Control','no-store');res.json({ok:true,imported:missing.length});
 }catch(error){console.error('Legacy AI conversation import failed:',error);res.status(500).json({error:'Could not import previous AI conversation'});}
});

app.get('/api/admin/push-subscriptions',requireSuperAdmin,async(req,res)=>{
  try{
    const [subscriptions]=await q(`SELECT s.id,s.user_id,s.device_name,s.browser_name,s.os_name,s.device_type,s.platform,s.language,s.timezone,s.screen_resolution,s.permission_status,s.user_agent,s.created_at,s.updated_at,u.display_name,u.official_name,u.role,u.avatar_url,COALESCE(ns.push_enabled,0) push_enabled FROM push_subscriptions s JOIN users u ON u.id=s.user_id LEFT JOIN notification_settings ns ON ns.user_id=s.user_id WHERE u.status='ACTIVE' ORDER BY s.updated_at DESC,s.id DESC LIMIT 2000`);
    res.set('Cache-Control','no-store');res.json({subscriptions});
  }catch(error){console.error('Push subscriptions admin list failed:',error);res.status(500).json({error:'Could not load notification subscriptions'});}
});

app.get('/api/admin/ai-conversations',requireSuperAdmin,async(req,res)=>{
 try{
  await ensureAiConversationSchema();
  const [users]=await q(`SELECT u.id,u.display_name,u.official_name,u.role,u.avatar_url,
   COUNT(DISTINCT c.id) conversation_count,COUNT(m.id) message_count,MAX(c.updated_at) last_activity
   FROM users u LEFT JOIN b4_ai_conversations c ON c.user_id=u.id
   LEFT JOIN b4_ai_messages m ON m.conversation_id=c.id
   WHERE u.status='ACTIVE' AND EXISTS(SELECT 1 FROM b4_ai_conversations seen WHERE seen.user_id=u.id)
   GROUP BY u.id,u.display_name,u.official_name,u.role,u.avatar_url
   ORDER BY last_activity DESC,u.display_name ASC`);
  res.set('Cache-Control','no-store');res.json({users});
 }catch(error){console.error('AI conversations list failed:',error);res.status(500).json({error:'Could not load AI conversations'});}
});
app.get('/api/admin/ai-conversations/:userId',requireSuperAdmin,async(req,res)=>{
 try{
  await ensureAiConversationSchema();
  const userId=Number(req.params.userId);if(!Number.isSafeInteger(userId)||userId<=0)return res.status(400).json({error:'Invalid user'});
  const [users]=await q("SELECT id,display_name,official_name,role,avatar_url FROM users WHERE id=? LIMIT 1",[userId]);
  if(!users[0])return res.status(404).json({error:'User not found'});
  const [conversations]=await q(`SELECT c.id,c.conversation_key,c.title,c.created_at,c.updated_at,COUNT(m.id) message_count
   FROM b4_ai_conversations c LEFT JOIN b4_ai_messages m ON m.conversation_id=c.id
   WHERE c.user_id=? GROUP BY c.id,c.conversation_key,c.title,c.created_at,c.updated_at
   ORDER BY c.updated_at DESC,c.id DESC`,[userId]);
  res.set('Cache-Control','no-store');res.json({user:users[0],conversations});
 }catch(error){console.error('AI user conversations failed:',error);res.status(500).json({error:'Could not load user conversations'});}
});
app.get('/api/admin/ai-conversations/:userId/:conversationId',requireSuperAdmin,async(req,res)=>{
 try{
  await ensureAiConversationSchema();
  const userId=Number(req.params.userId),conversationId=Number(req.params.conversationId);
  if(!Number.isSafeInteger(userId)||userId<=0||!Number.isSafeInteger(conversationId)||conversationId<=0)return res.status(400).json({error:'Invalid conversation'});
  const [rows]=await q(`SELECT c.id,c.title,c.created_at,c.updated_at,u.id user_id,u.display_name,u.official_name,u.role,u.avatar_url
   FROM b4_ai_conversations c JOIN users u ON u.id=c.user_id WHERE c.id=? AND c.user_id=? LIMIT 1`,[conversationId,userId]);
  if(!rows[0])return res.status(404).json({error:'Conversation not found'});
  const [messages]=await q("SELECT id,role,content,provider,model,created_at FROM b4_ai_messages WHERE conversation_id=? ORDER BY created_at ASC,id ASC",[conversationId]);
  await audit(req,'AI_CONVERSATION_VIEWED','ai_conversation',conversationId,{userId});
  res.set('Cache-Control','no-store');res.json({user:rows[0],conversation:rows[0],messages});
 }catch(error){console.error('AI conversation detail failed:',error);res.status(500).json({error:'Could not load conversation'});}
});

app.post('/api/ai', requirePermission('USE_AI'), async (req,res)=>{
  const user=await userById(req.session.userId);
  if(!user||user.status!=='ACTIVE') return res.status(401).json({error:'Account is not active'});
  if(user.role!=='STUDENT' && !Number(user.is_super_admin)) return res.status(403).json({error:'AI is available to B4 students'});
  const message=String(req.body?.message||'').trim();
  if(!message) return res.status(400).json({error:'Message required'});
  if(message.length>30000)return res.status(400).json({error:'Conversation is too long. Start a new chat or shorten the history.'});
  const rawUserMessage=String(req.body?.userMessage||message).trim().slice(0,4000);
  const conversationKey=String(req.body?.conversationId||'').trim();
  if(!/^[A-Za-z0-9_-]{12,80}$/.test(conversationKey))return res.status(400).json({error:'Invalid conversation ID'});
  let aiConversationId=null;
  try{
   await ensureAiConversationSchema();
   await q("INSERT INTO b4_ai_conversations(user_id,conversation_key,title) VALUES(?,?,?) ON DUPLICATE KEY UPDATE updated_at=CURRENT_TIMESTAMP",[req.session.userId,conversationKey,rawUserMessage.slice(0,180)||'AI conversation']);
   const [rows]=await q("SELECT id FROM b4_ai_conversations WHERE user_id=? AND conversation_key=? LIMIT 1",[req.session.userId,conversationKey]);
   aiConversationId=Number(rows[0]?.id||0)||null;
   if(aiConversationId)await q("INSERT INTO b4_ai_messages(conversation_id,role,content) VALUES(?,'user',?)",[aiConversationId,rawUserMessage]);
  }catch(error){console.error('AI conversation persistence failed:',error);return res.status(503).json({error:'AI conversation storage is temporarily unavailable. Please try again.'});}
  const saveAiAnswer=async(answer,provider,model)=>{
   if(!aiConversationId)return;
   await q("INSERT INTO b4_ai_messages(conversation_id,role,content,provider,model) VALUES(?,'assistant',?,?,?)",[aiConversationId,String(answer||''),String(provider||''),String(model||'')]);
   await q("UPDATE b4_ai_conversations SET updated_at=CURRENT_TIMESTAMP WHERE id=?",[aiConversationId]);
  };

  // Keep a student-selected form of address across conversations and devices.
  const explicitNamePatterns=[
    /(?:عايز(?:ك)?|عاوز(?:ك)?|ممكن|لو\s*سمحت)?\s*(?:تناديني|تندهلي|ناديني)\s*(?:باسم\s*|بـ?\s*)[«"“']?([^،.!؟?\n"'»”]{1,60})/i,
    /\b(?:call\s+me|address\s+me\s+as)\s+[“"']?([^,!.?\n"'”]{1,60})/i
  ];
  let requestedName=null;
  for(const pattern of explicitNamePatterns){const match=rawUserMessage.match(pattern);if(match?.[1]){requestedName=match[1].trim().replace(/\s+/g,' ').slice(0,60);break;}}
  if(requestedName){
    requestedName=requestedName.replace(/[«»“”]/g,'').trim();
    if(requestedName.length>=1)await q('INSERT INTO b4_ai_preferences(user_id,preferred_name) VALUES(?,?) ON DUPLICATE KEY UPDATE preferred_name=VALUES(preferred_name)',[req.session.userId,requestedName]);
  }
  const [aiPreferences]=await q('SELECT preferred_name FROM b4_ai_preferences WHERE user_id=? LIMIT 1',[req.session.userId]);
  const officialName=String(user.official_name||user.display_name||'B4 student').trim();
  const firstName=officialName.split(/\s+/)[0]||'B4 student';
  const preferredName=String(aiPreferences[0]?.preferred_name||firstName).trim();
  const instruction='You are B4 AI Assistant for a secondary-school Telecommunication class. The signed-in student\'s Official Name is '+officialName+'. Address them by their first name, '+firstName+', unless they have explicitly asked for a different nickname. Their current preferred form of address is '+preferredName+'. Use that exact preferred name naturally and occasionally, not in every sentence. If they ask who you are speaking with, answer using their preferred name. If they explicitly request a new name to be called, acknowledge it and use it from then on. Do not claim to know personal details beyond the account name and conversation. Explain academic topics clearly and safely. Do not invent private class data. Prefer Egyptian Arabic for Arabic questions and English for English questions. IMPORTANT EGYPTIAN DIALECT UNDERSTANDING: Understand everyday Egyptian Arabic (Masri) slang, colloquial expressions, abbreviations, spelling variations, and informal chat naturally. Examples include: اشطا/أشطة = okay, agreed, sounds good; خلصانة = settled/done/no problem depending on context; قشطة = good/fine; تمام التمام = everything is great; فكك = never mind/forget it; سيبك من = leave aside/dont worry about; جامد/فشيخ = great/impressive (context-dependent); يسطا/يا عم = casual ways of addressing someone; فل = excellent/all good; مفيش مشكلة = no problem; من الآخر = in short/get to the point; هات من الآخر = give me the bottom line; على الله = hopefully/lets see depending on context; اتصرف = handle it/do what is needed; كبر دماغك = dont overthink it; and other current Egyptian slang. These are examples, not a closed dictionary: infer meaning from the whole sentence and conversation, including playful, sarcastic, or figurative usage. Do not interpret slang literally when it clearly has a common colloquial meaning. If an expression is genuinely ambiguous, ask a short natural clarification instead of guessing. When the user writes in Egyptian Arabic, answer in natural, fluent Egyptian Arabic, matching their level of informality respectfully; do not force slang into every sentence, exaggerate it, or sound like a caricature. Keep technical and school explanations accurate while making them easy to understand in Egyptian Arabic.';
  const groqKey=String(process.env.GROQ_API_KEY||'').trim();
  const groqModel=String(process.env.GROQ_MODEL||'openai/gpt-oss-20b').trim();
  const geminiKey=String(process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY||'').trim();
  const configuredGeminiModel=String(process.env.GEMINI_MODEL||'').trim();
  const geminiModels=[...new Set([configuredGeminiModel,'gemini-3.8-flash','gemini-3.5-flash-lite'].filter(Boolean))];
  const providerErrors=[];

  // Groq is primary. A quota/rate-limit fallback stays on Gemini until Cairo midnight.
  if(groqKey && Date.now()>=groqFallbackUntil){
    try{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),25000);
      let response;
      try{
        response=await fetch('https://api.groq.com/openai/v1/chat/completions',{
          method:'POST',
          headers:{'Authorization':'Bearer '+groqKey,'Content-Type':'application/json'},
          body:JSON.stringify({
            model:groqModel,
            messages:[{role:'system',content:instruction},{role:'user',content:message}],
            temperature:0.7,
            max_completion_tokens:900
          }),
          signal:controller.signal
        });
      }finally{clearTimeout(timeout);}
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        const errorMessage=String(data?.error?.message||data?.message||'Groq request failed');
        providerErrors.push({provider:'groq',status:response.status,message:errorMessage.slice(0,500)});
        if(response.status===429||/quota|rate.?limit|daily limit|billing limit/i.test(errorMessage)){
          groqFallbackUntil=nextCairoMidnightEpoch();
          console.warn('Groq daily limit reached; Gemini fallback remains active until Cairo midnight',{resetAt:new Date(groqFallbackUntil).toISOString()});
        }
        console.error('Groq AI error',{status:response.status,code:data?.error?.code||data?.error?.type||null,message:errorMessage.slice(0,500),model:groqModel});
      }else{
        const answer=String(data?.choices?.[0]?.message?.content||'').trim();
        if(answer){await saveAiAnswer(answer,'groq',data?.model||groqModel);return res.json({answer,provider:'groq',model:data?.model||groqModel});}
        providerErrors.push({provider:'groq',status:502,message:'Empty Groq response'});
        console.warn('Groq AI returned an empty response',{model:groqModel});
      }
    }catch(err){
      const messageText=String(err?.name==='AbortError'?'Groq request timed out':err?.message||'Groq network error');
      providerErrors.push({provider:'groq',status:0,message:messageText.slice(0,500)});
      console.error('Groq AI connection error',{model:groqModel,message:messageText.slice(0,500)});
    }
  }else if(!groqKey){
    providerErrors.push({provider:'groq',status:0,message:'GROQ_API_KEY is not configured'});
    console.warn('Groq AI skipped: GROQ_API_KEY is not configured');
  }else{
    console.info('Groq daily fallback window active; using Gemini until Cairo midnight',{resetAt:new Date(groqFallbackUntil).toISOString()});
  }

  // Automatic Gemini fallback for Groq quota/rate limits, overloads,
  // unavailable models, network errors, and missing/invalid Groq setup.
  if(!geminiKey){
    console.error('AI fallback unavailable: GEMINI_API_KEY is not configured');
    return res.status(503).json({error:'Groq is unavailable and Gemini fallback is not configured. Add GROQ_API_KEY and GEMINI_API_KEY in Railway Variables.'});
  }
  let lastGeminiError=null;
  for(const model of geminiModels){
    try{
      const ai=new GoogleGenAI({apiKey:geminiKey});
      const out=await ai.models.generateContent({model,contents:message,config:{systemInstruction:instruction,maxOutputTokens:900}});
      const answer=String(out?.text||'').trim();
      if(answer){await saveAiAnswer(answer,'gemini',model);return res.json({answer,provider:'gemini',model,fallback:true});}
      lastGeminiError=new Error('Empty Gemini response');
    }catch(err){
      lastGeminiError=err;
      const status=Number(err?.status||err?.statusCode||0);
      const msg=String(err?.message||'');
      console.error('Gemini fallback error',{model,status,code:err?.code||err?.error?.status||null,message:msg.slice(0,700)});
      if(status===401||status===403)break;
    }
  }
  const geminiMessage=String(lastGeminiError?.message||'Gemini fallback failed');
  if(/quota|resource.?exhausted|rate.?limit|429/i.test(geminiMessage)){
    return res.status(503).json({error:'Groq is unavailable and Gemini quota/rate limit was also reached. Check both providers usage limits.'});
  }
  if(/not found|unsupported model|model.*not available|404/i.test(geminiMessage)){
    return res.status(502).json({error:'Groq is unavailable and the configured Gemini fallback model is unavailable. Check GEMINI_MODEL in Railway Variables.'});
  }
  return res.status(502).json({error:'Both AI providers failed. Check Groq and Gemini keys, model settings, and Railway logs.'});
});

app.get('/api/auth/linked', requireAuth, async (req,res)=>{
  const [rows]=await q('SELECT provider,provider_email,created_at FROM linked_accounts WHERE user_id=? ORDER BY provider',[req.session.userId]);
  res.json({linked:rows});
});

async function startGoogleOAuth(req,res,mode){
  const clientId=process.env.GOOGLE_CLIENT_ID,redirectUri=process.env.GOOGLE_REDIRECT_URI||process.env.GOOGLE_CALLBACK_URL;
  if(!clientId||!redirectUri)return res.status(503).json({error:'Google linking is not configured'});
  const state=crypto.randomBytes(32).toString('hex');req.session.googleOAuthState=state;req.session.googleOAuthMode=mode;
  const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');u.searchParams.set('client_id',clientId);u.searchParams.set('redirect_uri',redirectUri);u.searchParams.set('response_type','code');u.searchParams.set('scope','openid email profile');u.searchParams.set('state',state);u.searchParams.set('access_type','online');u.searchParams.set('prompt','select_account');
  await new Promise((resolve,reject)=>req.session.save(error=>error?reject(error):resolve()));
  res.redirect(u.toString());
}
app.get('/api/auth/google/start',requireAuth,(req,res)=>startGoogleOAuth(req,res,'link'));
app.get('/api/auth/google/login',(req,res)=>startGoogleOAuth(req,res,'login'));
app.get('/api/classroom/connect',requireAuth,async(req,res)=>{
  try{
    const [admin]=await q('SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    if(!admin[0]||admin[0].status!=='ACTIVE'||Number(admin[0].is_super_admin)!==1)return res.status(403).json({error:'Super administrator access required'});
    const clientId=process.env.GOOGLE_CLIENT_ID,redirectUri=process.env.GOOGLE_REDIRECT_URI||process.env.GOOGLE_CALLBACK_URL;
    if(!clientId||!redirectUri||!process.env.GOOGLE_CLIENT_SECRET)return res.status(503).json({error:'Google OAuth is not configured'});
    const state=crypto.randomBytes(32).toString('hex');req.session.googleOAuthState=state;req.session.googleOAuthMode='classroom';
    const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    u.searchParams.set('client_id',clientId);u.searchParams.set('redirect_uri',redirectUri);u.searchParams.set('response_type','code');
    u.searchParams.set('scope','openid email profile https://www.googleapis.com/auth/classroom.announcements.readonly https://www.googleapis.com/auth/classroom.courses.readonly https://www.googleapis.com/auth/classroom.rosters.readonly https://www.googleapis.com/auth/classroom.profile.photos https://www.googleapis.com/auth/classroom.profile.emails https://www.googleapis.com/auth/drive.readonly');
    u.searchParams.set('state',state);u.searchParams.set('access_type','offline');u.searchParams.set('prompt','consent select_account');
    await new Promise((resolve,reject)=>req.session.save(error=>error?reject(error):resolve()));
    res.redirect(u.toString());
  }catch(e){console.error('Classroom OAuth start failed:',e.message);res.status(500).json({error:'Could not start Google Classroom connection'});}
});
app.get('/api/classroom/disconnect',requireAuth,async(req,res)=>{
  try{
    const [admin]=await q('SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    if(!admin[0]||admin[0].status!=='ACTIVE'||Number(admin[0].is_super_admin)!==1)return res.status(403).json({error:'Super administrator access required'});
    const [rows]=await q('SELECT refresh_token_enc FROM b4_classroom_connection WHERE id=1 LIMIT 1');
    if(!rows[0])return res.json({ok:true,connected:false,message:'Google Classroom is already disconnected'});
    let revoked=false;
    try{
      const refreshToken=decryptClassroomToken(rows[0].refresh_token_enc);
      const revokeRes=await fetch('https://oauth2.googleapis.com/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({token:refreshToken})});
      revoked=revokeRes.ok;
      if(!revokeRes.ok)console.warn('Google Classroom token revocation failed:',revokeRes.status);
    }catch(error){
      console.warn('Google Classroom token revocation skipped:',error.message);
    }
    await q('DELETE FROM b4_classroom_connection WHERE id=1');
    await audit(req,'GOOGLE_CLASSROOM_DISCONNECTED','google_classroom',null,{token_revoked:revoked});
    return res.json({ok:true,connected:false,tokenRevoked:revoked,message:'Google Classroom disconnected. Existing imported announcements were preserved.'});
  }catch(e){
    console.error('Classroom disconnect failed:',e.message);
    return res.status(500).json({error:'Could not disconnect Google Classroom'});
  }
});
app.get('/api/classroom/status',requireAuth,async(req,res)=>{
  const [admin]=await q('SELECT is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
  if(!Number(admin[0]?.is_super_admin))return res.status(403).json({error:'Super administrator access required'});
  const [rows]=await q('SELECT course_id,account_email,last_synced_at,last_error FROM b4_classroom_connection WHERE id=1 LIMIT 1');
  res.json({connected:!!rows[0],courseId:CLASSROOM_COURSE_ID,accountEmail:rows[0]?.account_email||null,lastSyncedAt:rows[0]?.last_synced_at||null,lastError:rows[0]?.last_error||null});
});

app.get('/api/auth/google/callback',async(req,res)=>{
  try{
    const mode=req.session.googleOAuthMode||'link';
    if(req.query.error)return res.redirect(mode==='classroom'?'/?classroom=cancelled':'/?google=cancelled');
    if(!req.query.code||req.query.state!==req.session.googleOAuthState)return res.status(400).send('Google OAuth state mismatch.');
    const clientId=process.env.GOOGLE_CLIENT_ID,clientSecret=process.env.GOOGLE_CLIENT_SECRET,redirectUri=process.env.GOOGLE_REDIRECT_URI||process.env.GOOGLE_CALLBACK_URL;
    if(!clientId||!clientSecret||!redirectUri)return res.status(503).send('Google linking is not configured.');
    const tokenRes=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({code:String(req.query.code),client_id:clientId,client_secret:clientSecret,redirect_uri:redirectUri,grant_type:'authorization_code'})});
    const tokens=await tokenRes.json();if(!tokenRes.ok||!tokens.access_token)throw new Error('Google token exchange failed');
    if(mode==='classroom'){
      if(!req.session.userId)return res.redirect('/?classroom=login-required');
      const [admin]=await q('SELECT is_super_admin,status FROM users WHERE id=? LIMIT 1',[req.session.userId]);
      if(!admin[0]||admin[0].status!=='ACTIVE'||Number(admin[0].is_super_admin)!==1)return res.status(403).send('Super administrator access required.');
      const infoRes=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+tokens.access_token}});
      const info=await infoRes.json();if(!infoRes.ok||!info.sub)throw new Error('Google account verification failed');
      let refreshToken=tokens.refresh_token;
      if(!refreshToken){
        const [existing]=await q('SELECT refresh_token_enc FROM b4_classroom_connection WHERE id=1');
        if(!existing[0])throw new Error('Google did not return a refresh token. Reconnect and grant access.');
        refreshToken=decryptClassroomToken(existing[0].refresh_token_enc);
      }
      await q('INSERT INTO b4_classroom_connection(id,course_id,account_email,refresh_token_enc,last_error) VALUES(1,?,?,?,NULL) ON DUPLICATE KEY UPDATE course_id=VALUES(course_id),account_email=VALUES(account_email),refresh_token_enc=VALUES(refresh_token_enc),last_error=NULL',[CLASSROOM_COURSE_ID,info.email||null,encryptClassroomToken(refreshToken)]);
      delete req.session.googleOAuthState;delete req.session.googleOAuthMode;
      return res.redirect('/?classroom=connected');
    }
    const infoRes=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+tokens.access_token}});
    const info=await infoRes.json();if(!infoRes.ok||!info.sub)throw new Error('Google user info failed');
    const [owner]=await q("SELECT user_id FROM linked_accounts WHERE provider='GOOGLE' AND provider_user_id=? LIMIT 1",[String(info.sub)]);
    if(mode==='login'){
      if(!owner[0])return res.redirect('/?google=not-linked');
      const [u]=await q('SELECT id,role,status,session_version FROM users WHERE id=? LIMIT 1',[owner[0].user_id]);
      if(!u[0]||u[0].status!=='ACTIVE')return res.redirect('/?google=disabled');
      req.session.userId=u[0].id;req.session.role=u[0].role;req.session.sessionVersion=Number(u[0].session_version||1);await audit(req,'GOOGLE_LOGIN','user',u[0].id,{email:info.email||null});
      delete req.session.googleOAuthState;delete req.session.googleOAuthMode;return res.redirect('/?google=login');
    }
    if(!req.session.userId)return res.redirect('/?google=login-required');
    if(owner[0]&&Number(owner[0].user_id)!==Number(req.session.userId))return res.redirect('/?google=already-linked');
    const picture=(()=>{try{const u=new URL(String(info.picture||''));return u.protocol==='https:'&&/(^|\.)googleusercontent\.com$/i.test(u.hostname)?u.toString().slice(0,1000):null;}catch{return null;}})();
    if(!owner[0]){await q("INSERT INTO linked_accounts(user_id,provider,provider_user_id,provider_email,google_picture_url) VALUES(?,'GOOGLE',?,?,?)",[req.session.userId,String(info.sub),info.email||null,picture]);await audit(req,'GOOGLE_LINKED','user',req.session.userId,{email:info.email||null,has_picture:!!picture});}
    else await q("UPDATE linked_accounts SET provider_email=?,google_picture_url=COALESCE(?,google_picture_url) WHERE provider='GOOGLE' AND provider_user_id=? AND user_id=?",[info.email||null,picture,String(info.sub),req.session.userId]);
    delete req.session.googleOAuthState;delete req.session.googleOAuthMode;res.redirect('/?google=linked');
  }catch(e){console.error('Google OAuth failed:',e.message);res.redirect('/?google=error');}
});
app.delete('/api/auth/linked/GOOGLE',requireAuth,async(req,res)=>{const [r]=await q("DELETE FROM linked_accounts WHERE user_id=? AND provider='GOOGLE'",[req.session.userId]);if(r.affectedRows)await audit(req,'GOOGLE_UNLINKED','user',req.session.userId);res.json({ok:true});});

app.post('/api/admin/resources', requirePermission('MANAGE_RESOURCES'), async(req,res)=>{
  try{
    const body=req.body||{};
    const title=String(body.title||'').trim();
    const description=String(body.description||'').trim();
    const url=String(body.url||'').trim();
    const subjectId=body.subjectId?Number(body.subjectId):null;
    const resourceType=['LINK','FILE','VIDEO','NOTE'].includes(body.resourceType)?body.resourceType:(url?'LINK':'NOTE');
    if(!title)return res.status(400).json({error:'Resource title is required'});
    if(subjectId!==null&&!Number.isSafeInteger(subjectId))return res.status(400).json({error:'Invalid subject'});
    if(url&& !/^https?:\/\//i.test(url))return res.status(400).json({error:'Link must start with http:// or https://'});
    const [r]=await q('INSERT INTO resources(title,description,url,resource_type,subject_id,class_name,created_by) VALUES(?,?,?,?,?,\'B4\',?)',[title,description,url||null,resourceType,subjectId,req.session.userId]);
    await audit(req,'RESOURCE_CREATED','resource',r.insertId,{type:resourceType});
    await notifyClassExcept(req.session.userId,{type:'resource',title:'New Resource',body:title,entityId:r.insertId,url:'/?view=resources'});
    res.json({ok:true,id:r.insertId});
  }catch(e){
    console.error('Resource creation failed:',e);
    res.status(500).json({error:e?.code?('Could not publish resource: '+e.code):'Could not publish resource'});
  }
});

// Unified resource publisher: supports a normal link/note, a PDF, or both in one request.
// The PDF is optional, so publishing without choosing a file no longer hits the PDF-only endpoint.
app.post('/api/admin/resources/publish', requirePermission('MANAGE_RESOURCES'), pdfUpload.single('file'), async(req,res)=>{
  try{
    const title=String(req.body?.title||'').trim();
    const description=String(req.body?.description||'').trim();
    const url=String(req.body?.url||'').trim();
    const subjectId=req.body?.subjectId?Number(req.body.subjectId):null;
    if(!title)return res.status(400).json({error:'Resource title is required'});
    if(subjectId!==null&&!Number.isSafeInteger(subjectId))return res.status(400).json({error:'Invalid subject'});
    if(url&&!/^https?:\/\//i.test(url))return res.status(400).json({error:'Link must start with http:// or https://'});
    const hasFile=!!req.file;
    const resourceType=hasFile?'FILE':(url?'LINK':'NOTE');
    const [r]=await q(
      'INSERT INTO resources(title,description,url,resource_type,subject_id,class_name,created_by) VALUES(?,?,?,?,?,\'B4\',?)',
      [title,description,url||null,resourceType,subjectId,req.session.userId]
    );
    let fileUrl=null;
    if(hasFile){
      const [f]=await q(
        'INSERT INTO resource_files(resource_id,filename,mime_type,data) VALUES(?,?,?,?)',
        [r.insertId,req.file.originalname,'application/pdf',req.file.buffer]
      );
      fileUrl='/api/resources/files/'+f.insertId;
    }
    await audit(req,'RESOURCE_CREATED','resource',r.insertId,{type:resourceType,has_file:hasFile});
    await notifyClassExcept(req.session.userId,{type:'resource',title:'New Resource',body:title,entityId:r.insertId,url:'/?view=resources'});
    res.json({ok:true,id:r.insertId,fileUrl});
  }catch(e){
    console.error('Resource publish failed:',e);
    res.status(500).json({error:e?.sqlMessage||e?.message||'Could not publish resource'});
  }
});

app.post('/api/admin/resources/pdf', requirePermission('MANAGE_RESOURCES'), pdfUpload.single('file'), async(req,res)=>{
  if(!req.file) return res.status(400).json({error:'PDF file is required'});
  try{
    const title=String(req.body?.title||req.file.originalname).trim();
    const description=String(req.body?.description||'').trim();
    const subjectId=req.body?.subjectId?Number(req.body.subjectId):null;
    const [r]=await q('INSERT INTO resources(title,description,resource_type,subject_id,class_name,created_by) VALUES(?,?,\'FILE\',?,\'B4\',?)',[title,description,subjectId||null,req.session.userId]);
    await q('INSERT INTO resource_files(resource_id,filename,mime_type,data) VALUES(?,?,?,?)',[r.insertId,req.file.originalname,'application/pdf',req.file.buffer]);
    await audit(req,'PDF_UPLOADED','resource',r.insertId,{filename:req.file.originalname});
    await notifyClassExcept(req.session.userId,{type:'resource',title:'New Resource',body:title,entityId:r.insertId,url:'/?view=resources'});
    res.json({ok:true,id:r.insertId,fileUrl:'/api/resources/files/'+r.insertId});
  }catch(e){
    console.error('PDF upload failed:',e);
    res.status(500).json({error:e?.sqlMessage||e?.message||'Could not upload PDF'});
  }
});

app.get('/api/resources/files/:id', requireAuth, async(req,res)=>{
  const id=Number(req.params.id); if(!Number.isSafeInteger(id)) return res.status(400).end();
  const [rows]=await q('SELECT rf.filename,rf.mime_type,rf.data FROM resource_files rf JOIN resources r ON r.id=rf.resource_id WHERE rf.id=? AND r.class_name=\'B4\' LIMIT 1',[id]);
  if(!rows[0]) return res.status(404).end();
  res.setHeader('Content-Type',rows[0].mime_type);
  res.setHeader('Content-Disposition','inline; filename*=UTF-8\'\''+encodeURIComponent(rows[0].filename));
  res.send(rows[0].data);
});
app.delete('/api/admin/resources/:id/file', requirePermission('MANAGE_RESOURCES'), async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid resource id'});
  try{
    await assertTeacherOwner(req,'resources',id);
    const [resources]=await q("SELECT id,url FROM resources WHERE id=? AND class_name='B4' LIMIT 1",[id]);
    if(!resources[0])return res.status(404).json({error:'Resource not found'});
    const [removed]=await q('DELETE FROM resource_files WHERE resource_id=?',[id]);
    await q("UPDATE resources SET resource_type=CASE WHEN COALESCE(url,'')<>'' THEN 'LINK' ELSE 'NOTE' END,file_url=NULL WHERE id=? AND class_name='B4'",[id]);
    await audit(req,'RESOURCE_FILE_DELETED','resource',id,{removed_files:removed.affectedRows});
    res.json({ok:true});
  }catch(e){res.status(e.statusCode||500).json({error:e.message||'Could not remove resource file'});}
});

app.post('/api/admin/resources/:id/pdf', requirePermission('MANAGE_RESOURCES'), pdfUpload.single('file'), async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)||!req.file) return res.status(400).json({error:'Valid resource id and PDF file are required'});
  try{ await assertTeacherOwner(req,'resources',id); }catch(e){ return res.status(e.statusCode||403).json({error:e.message}); }
  const [resource]=await q("SELECT id,title FROM resources WHERE id=? AND class_name='B4' LIMIT 1",[id]);
  if(!resource[0]) return res.status(404).json({error:'Resource not found'});
  await q('DELETE FROM resource_files WHERE resource_id=?',[id]);
  const [fileRow]=await q('INSERT INTO resource_files(resource_id,filename,mime_type,data) VALUES(?,?,?,?)',[id,req.file.originalname,'application/pdf',req.file.buffer]);
  await q("UPDATE resources SET resource_type='FILE',url=NULL,file_url=NULL WHERE id=?",[id]);
  await audit(req,'PDF_REPLACED','resource',id,{filename:req.file.originalname});
  res.json({ok:true,fileUrl:'/api/resources/files/'+fileRow.insertId});
});

app.get('/api/admin/exam-draft',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const [rows]=await q('SELECT draft_json,updated_at,(updated_at < (NOW() - INTERVAL 24 HOUR)) AS expired FROM b4_exam_drafts WHERE user_id=? LIMIT 1',[req.session.userId]);
  if(!rows[0])return res.json({draft:null});
  if(Number(rows[0].expired)===1){
    await q('DELETE FROM b4_exam_drafts WHERE user_id=?',[req.session.userId]);
    return res.json({draft:null,expired:true});
  }
  try{
    await q('UPDATE b4_exam_drafts SET updated_at=CURRENT_TIMESTAMP WHERE user_id=?',[req.session.userId]);
    return res.json({draft:JSON.parse(rows[0].draft_json),updatedAt:rows[0].updated_at});
  }catch{
    await q('DELETE FROM b4_exam_drafts WHERE user_id=?',[req.session.userId]);
    return res.json({draft:null});
  }
});
app.put('/api/admin/exam-draft',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const draft=req.body?.draft;
  if(!draft||!Array.isArray(draft.questions)||!draft.questions.length)return res.status(400).json({error:'Invalid exam draft'});
  const json=JSON.stringify(draft);
  if(Buffer.byteLength(json,'utf8')>2*1024*1024)return res.status(413).json({error:'Exam draft is too large'});
  await q('INSERT INTO b4_exam_drafts(user_id,draft_json) VALUES(?,?) ON DUPLICATE KEY UPDATE draft_json=VALUES(draft_json),updated_at=CURRENT_TIMESTAMP',[req.session.userId,json]);
  res.json({ok:true});
});
app.delete('/api/admin/exam-draft',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  await q('DELETE FROM b4_exam_drafts WHERE user_id=?',[req.session.userId]);
  res.json({ok:true});
});

app.post('/api/admin/exams', requirePermission('MANAGE_EXAMS'), async(req,res)=>{
  const {title,description='',subjectId=null,endsAt=null,durationMinutes=null,questions=[]}=req.body||{};
  if(!title?.trim()) return res.status(400).json({error:'Exam title is required'});
  if(!Array.isArray(questions)||!questions.length) return res.status(400).json({error:'Add at least one question'});

  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const startMs=Date.now(),endMs=cairoEpoch(endsAt);if(endsAt&&!Number.isFinite(endMs))throw new Error('Invalid deadline');if(endMs!==null&&endMs<=startMs)throw new Error('Deadline must be after the current time');const [e]=await conn.execute('INSERT INTO exams(title,description,subject_id,class_name,starts_at,ends_at,timer_started_ms,ends_at_ms,duration_minutes,status,created_by) VALUES(?,?,?,?,NULL,?,?,?, ?,\'OPEN\',?)',[title.trim(),description.trim(),subjectId||null,'B4',endsAt||null,startMs,endMs,durationMinutes?Number(durationMinutes):null,req.session.userId]);
    let inserted=0;
    for(let i=0;i<questions.length;i++){
      const qn=questions[i]; const text=String(qn.questionText||'').trim(); if(!text) continue;
      const type=['MCQ','TRUE_FALSE','SHORT','LONG'].includes(qn.questionType)?qn.questionType:'MCQ';
      const opts=type==='MCQ'?(Array.isArray(qn.options)?qn.options.map(v=>String(v||'').trim()).filter(Boolean).slice(0,8):[]):null;
      if(type==='MCQ' && (!opts || opts.length<2)) throw new Error('MCQ needs at least two options');
      const rawCorrect=String(qn.correctAnswer??'').trim().toUpperCase();const correct=type==='MCQ'?String(qn.correctAnswer||'').trim():(type==='TRUE_FALSE'?rawCorrect:null);if(type==='TRUE_FALSE'&&!['TRUE','FALSE'].includes(correct))throw new Error('True/False questions must have TRUE or FALSE as the correct answer');
      if(type==='MCQ' && !opts.includes(correct)) throw new Error('Correct answer must be one of the MCQ options');
      await conn.execute('INSERT INTO exam_questions(exam_id,question_text,question_type,options_json,correct_answer,points,sort_order) VALUES(?,?,?,?,?,?,?)',[e.insertId,text,type,opts?JSON.stringify(opts):null,correct,Math.max(.5,Number(qn.points)||1),inserted++]);
    }
    if(!inserted) throw new Error('Add at least one valid question');
    await conn.execute('DELETE FROM b4_exam_drafts WHERE user_id=?',[req.session.userId]);
    await conn.commit();await audit(req,'EXAM_CREATED','exam',e.insertId,{title:title.trim()});await notifyClassExcept(req.session.userId,{type:'exam',title:'New Exam',body:title.trim(),entityId:e.insertId,url:'/?view=exams&id='+e.insertId});pushGlobalEvent('data-changed',{path:'/api/admin/exams/'+e.insertId,method:'POST',examId:e.insertId});res.json({ok:true,id:e.insertId});
  }catch(e){await conn.rollback();res.status(400).json({error:e.message})}finally{conn.release();}
});

app.get('/api/exams/live',requireAuth,async(req,res)=>{
  try{
    const [exams]=await q(`
      SELECT e.id,e.title,e.description,e.subject_id,e.created_by,
        DATE_FORMAT(e.created_at,'%Y-%m-%d %H:%i:%s') created_at,
        e.timer_started_ms,e.ends_at_ms,s.name subject_name,
        DATE_FORMAT(e.starts_at,'%Y-%m-%d %H:%i:%s') starts_at,
        DATE_FORMAT(e.ends_at,'%Y-%m-%d %H:%i:%s') ends_at,
        e.duration_minutes,ea.status attempt_status,
        ea.score attempt_score,ea.submitted_at attempt_submitted_at
      FROM exams e
      LEFT JOIN subjects s ON s.id=e.subject_id
      LEFT JOIN exam_attempts ea ON ea.exam_id=e.id AND ea.user_id=?
      WHERE e.class_name='B4'
      ORDER BY e.starts_at IS NULL,e.starts_at
    `,[req.session.userId]);
    const nowMs=Date.now();
    for(const exam of exams){
      const startMs=Number(exam.timer_started_ms)||cairoEpoch(exam.created_at);
      const endMs=Number(exam.ends_at_ms)||cairoEpoch(exam.ends_at);
      exam.exam_start_ms=startMs;
      exam.start_ms=startMs;
      exam.end_ms=endMs;
      exam.status=endMs!==null&&nowMs>=endMs?'CLOSED':'OPEN';
    }
    res.setHeader('Cache-Control','private, no-store');
    res.json({exams,server_now_ms:nowMs});
  }catch(e){
    console.error('Live exam center sync failed:',e);
    res.status(500).json({error:'Could not sync the Exam Center'});
  }
});

app.get('/api/exams/:id', requireAuth, async(req,res)=>{
  const id=Number(req.params.id); if(!Number.isSafeInteger(id)) return res.status(400).json({error:'Invalid exam'});
   const [ex]=await q("SELECT e.*,DATE_FORMAT(e.starts_at,'%Y-%m-%d %H:%i:%s') starts_at,DATE_FORMAT(e.ends_at,'%Y-%m-%d %H:%i:%s') ends_at,s.name subject_name FROM exams e LEFT JOIN subjects s ON s.id=e.subject_id WHERE e.id=? AND e.class_name='B4' LIMIT 1",[id]);
  if(!ex[0]) return res.status(404).json({error:'Exam not found'});
  const [attempt]=await q('SELECT id,status,started_at,submitted_at,score FROM exam_attempts WHERE exam_id=? AND user_id=? LIMIT 1',[id,req.session.userId]);
  res.json({exam:ex[0],attempt:attempt[0]||null});
});

app.post('/api/exams/:id/start', requireAuth, async(req,res)=>{
  const id=Number(req.params.id),deviceSession=String(req.sessionID||'');
  const now=new Date();
  if(!Number.isSafeInteger(id)||!deviceSession)return res.status(400).json({error:'Invalid exam or device session'});
  await q("CREATE TABLE IF NOT EXISTS exam_attempt_devices (attempt_id BIGINT UNSIGNED NOT NULL PRIMARY KEY, session_id VARCHAR(128) NOT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, CONSTRAINT fk_exam_attempt_devices_attempt FOREIGN KEY (attempt_id) REFERENCES exam_attempts(id) ON DELETE CASCADE) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const conn=await pool.getConnection();
  let exam=null,attempt=null;
  try{
    await conn.beginTransaction();
    const [ex]=await conn.execute("SELECT * FROM exams WHERE id=? AND class_name='B4' LIMIT 1",[id]);
    exam=ex[0];
    if(!exam){await conn.rollback();return res.status(404).json({error:'Exam not found'});}
    const startMs=cairoEpoch(exam.starts_at),endMs=cairoEpoch(exam.ends_at);
    if(startMs!==null&&now.getTime()<startMs){await conn.rollback();return res.status(403).json({error:'This exam is not open yet.',examClosed:true});}
    if(endMs!==null&&now.getTime()>=endMs){await conn.rollback();return res.status(403).json({error:'This exam is closed. You cannot start or submit it now.',examClosed:true});}
    const [existing]=await conn.execute('SELECT * FROM exam_attempts WHERE exam_id=? AND user_id=? LIMIT 1 FOR UPDATE',[id,req.session.userId]);
    if(existing[0]){
      attempt=existing[0];
      const [deviceRows]=await conn.execute('SELECT session_id FROM exam_attempt_devices WHERE attempt_id=? LIMIT 1 FOR UPDATE',[attempt.id]);
      if(deviceRows[0]&&deviceRows[0].session_id!==deviceSession){
        await conn.rollback();
        return res.status(409).json({error:'This exam is already open on another device. Continue on the device where you first opened it.',examInUse:true});
      }
      if(!deviceRows[0])await conn.execute('INSERT INTO exam_attempt_devices(attempt_id,session_id) VALUES(?,?)',[attempt.id,deviceSession]);
      if(attempt.status==='LOCKED'){
        await conn.commit();
        return res.status(423).json({error:'Exam Locked. Recorded reason: '+String(attempt.lock_reason||'Security rule triggered')+'. A Teacher must unlock this attempt before you can continue.',examLocked:true,lockReason:attempt.lock_reason||null});
      }
      if(attempt.status!=='STARTED'){
        await conn.commit();
        return res.status(403).json({error:'You have already submitted this exam'});
      }
    }else{
      const [created]=await conn.execute("INSERT INTO exam_attempts(exam_id,user_id,status) VALUES(?,?,'STARTED')",[id,req.session.userId]);
      const [createdRows]=await conn.execute('SELECT * FROM exam_attempts WHERE id=? LIMIT 1',[created.insertId]);
      attempt=createdRows[0];
      await conn.execute('INSERT INTO exam_attempt_devices(attempt_id,session_id) VALUES(?,?)',[attempt.id,deviceSession]);
    }
    await conn.commit();
  }catch(e){
    try{await conn.rollback()}catch{}
    if(e?.code==='ER_DUP_ENTRY'||e?.code==='ER_LOCK_DEADLOCK')return res.status(409).json({error:'An exam attempt is already being opened for this account. Refresh Exam Center and try again.',examInUse:true});
    console.error('Exam start/device binding failed:',e);
    return res.status(500).json({error:'Could not start this exam'});
  }finally{conn.release();}
  return sendExamStart(res,exam,attempt);
});

async function gradeAndMaybeFinalizeExamAttempt(attemptId,forceSubmit=false){
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [attemptRows]=await conn.execute(`SELECT a.id,a.exam_id,a.user_id,a.status,a.started_at,a.submitted_at,e.ends_at,e.duration_minutes,e.title
      FROM exam_attempts a JOIN exams e ON e.id=a.exam_id WHERE a.id=? FOR UPDATE`,[attemptId]);
    const attempt=attemptRows[0];
    if(!attempt){await conn.rollback();return null;}
    if(attempt.status!=='STARTED'){await conn.commit();return {status:attempt.status,alreadyFinal:true};}
    const started=new Date(attempt.started_at).getTime();
    const deadlines=[attempt.ends_at?cairoEpoch(attempt.ends_at):Infinity,attempt.duration_minutes?started+Number(attempt.duration_minutes)*60000:Infinity];
    const deadline=Math.min(...deadlines);
    const expired=forceSubmit||Date.now()>=deadline;
    const [questions]=await conn.execute('SELECT id,question_type,correct_answer,points FROM exam_questions WHERE exam_id=?',[attempt.exam_id]);
    const [answers]=await conn.execute('SELECT question_id,answer_text,image_size_bytes,is_correct,points_awarded FROM exam_answers WHERE attempt_id=?',[attempt.id]);
    const byQuestion=new Map(answers.map(x=>[Number(x.question_id),x]));
    let score=0,total=0;
    for(const question of questions){
      const saved=byQuestion.get(Number(question.id));
      const answer=String(saved?.answer_text??'').trim();
      if(['MCQ','TRUE_FALSE'].includes(question.question_type)){
        const correct=!!answer&&answer.toLowerCase()===String(question.correct_answer??'').trim().toLowerCase();
        const points=correct?Number(question.points||0):0;
        total+=Number(question.points||0);score+=points;
        await conn.execute(`INSERT INTO exam_answers(attempt_id,question_id,answer_text,is_correct,points_awarded)
          VALUES(?,?,?, ?,?) ON DUPLICATE KEY UPDATE is_correct=VALUES(is_correct),points_awarded=VALUES(points_awarded)`,
          [attempt.id,question.id,answer,correct?1:0,points]);
      }else if(saved&&saved.is_correct!==null){
        total+=Number(question.points||0);score+=saved.is_correct===1||saved.is_correct===true?Number(question.points||0):0;
      }else if(expired&&!saved){
        await conn.execute('INSERT IGNORE INTO exam_answers(attempt_id,question_id,answer_text,is_correct,points_awarded) VALUES(?,?,NULL,NULL,0)',[attempt.id,question.id]);
      }
    }
    if(expired){
      await conn.execute("UPDATE exam_attempts SET status='SUBMITTED',score=?,submitted_at=COALESCE(submitted_at,NOW()) WHERE id=? AND status IN ('STARTED','LOCKED')",[score,attempt.id]);
    }else{
      await conn.execute('UPDATE exam_attempts SET score=? WHERE id=?',[score,attempt.id]);
    }
    await conn.commit();
    if(expired){
      try{await audit({session:{userId:attempt.user_id}},'EXAM_AUTO_SUBMITTED','exam',attempt.exam_id,{attemptId:attempt.id,score,total})}catch{}
      try{
        const [teachers]=await q("SELECT id FROM users WHERE status='ACTIVE' AND id<>? AND (role='TEACHER' OR is_super_admin=1)",[attempt.user_id]);
        await notifyUsers(teachers.map(x=>x.id),{type:'exam_submission',title:'Exam Auto-Submitted',body:(await userById(attempt.user_id))?.display_name+' time expired for '+attempt.title,entityId:attempt.exam_id,url:'/?view=exams&id='+attempt.exam_id});
      }catch{}
      pushGlobalEvent('data-changed',{path:'/api/exams/'+attempt.exam_id+'/auto-submit',method:'POST',examId:attempt.exam_id,attemptId:attempt.id,userId:attempt.user_id});
      pushUserEvent(attempt.user_id,'exam-auto-submitted',{examId:attempt.exam_id,attemptId:attempt.id});
    }else{
      pushGlobalEvent('data-changed',{path:'/api/exams/'+attempt.exam_id+'/autosave-grade',method:'PUT',examId:attempt.exam_id,attemptId:attempt.id,userId:attempt.user_id});
    }
    return {status:expired?'SUBMITTED':attempt.status,score,total,auto:expired};
  }catch(e){try{await conn.rollback()}catch{};throw e}
  finally{conn.release()}
}

let examDeadlineSweepBusy=false;
setInterval(async()=>{
  if(examDeadlineSweepBusy)return;
  examDeadlineSweepBusy=true;
  try{
    const [expired]=await q(`SELECT a.id FROM exam_attempts a JOIN exams e ON e.id=a.exam_id
      WHERE a.status='STARTED' AND (
        (e.duration_minutes IS NOT NULL AND a.started_at + INTERVAL e.duration_minutes MINUTE <= NOW())
        OR (e.ends_at IS NOT NULL AND e.ends_at <= NOW())
      ) ORDER BY a.id LIMIT 100`);
    for(const row of expired)try{await gradeAndMaybeFinalizeExamAttempt(row.id,false)}catch(e){console.error('Exam auto-submit failed for attempt '+row.id,e)}
  }catch(e){console.error('Exam deadline sweep failed:',e)}
  finally{examDeadlineSweepBusy=false}
},10000);

let examDraftCleanupBusy=false;
setInterval(async()=>{
  if(examDraftCleanupBusy)return;
  examDraftCleanupBusy=true;
  try{await q('DELETE FROM b4_exam_drafts WHERE updated_at < (NOW() - INTERVAL 24 HOUR)')}
  catch(e){console.error('Exam draft cleanup failed:',e)}
  finally{examDraftCleanupBusy=false}
},10*60*1000);

async function sendExamStart(res,exam,attempt){
  const [questions]=await q('SELECT id,question_text,question_type,options_json,points,sort_order FROM exam_questions WHERE exam_id=? ORDER BY sort_order',[exam.id]);
  const start=new Date(attempt.started_at).getTime();
  const durationDeadline=exam.duration_minutes?start+Number(exam.duration_minutes)*60000:null;
  const endDeadline=cairoEpoch(exam.ends_at);
  const deadlines=[durationDeadline,endDeadline].filter(Boolean);
  const deadline=deadlines.length?new Date(Math.min(...deadlines)).toISOString():null;
  const [savedRows]=await q('SELECT question_id,answer_text,image_size_bytes FROM exam_answers WHERE attempt_id=?',[attempt.id]);
  const savedAnswers=Object.fromEntries(savedRows.map(x=>[String(x.question_id),String(x.answer_text??'')]));
  const savedImageIds=savedRows.filter(x=>Number(x.image_size_bytes)>0).map(x=>String(x.question_id));
  res.json({exam,attempt:{id:attempt.id,started_at:attempt.started_at,deadline},answers:savedAnswers,imageQuestionIds:savedImageIds,questions:questions.map(q=>({...q,options_json:typeof q.options_json==='string'?(JSON.parse(q.options_json||'[]')):(q.options_json||[])}))});
}

app.post('/api/exams/:id/security-event',requireAuth,async(req,res)=>{
  const examId=Number(req.params.id),eventType=String(req.body?.eventType||'').toUpperCase(),source=String(req.body?.source||'').slice(0,60);
  if(!Number.isSafeInteger(examId)||eventType!=='SCREENSHOT_ATTEMPT')return res.status(400).json({error:'Invalid security event'});
  try{
    const [rows]=await q("SELECT a.id,a.status,d.session_id FROM exam_attempts a LEFT JOIN exam_attempt_devices d ON d.attempt_id=a.id WHERE a.exam_id=? AND a.user_id=? LIMIT 1",[examId,req.session.userId]);
    const attempt=rows[0];if(!attempt)return res.status(404).json({error:'Exam attempt not found'});
    if(attempt.status!=='STARTED')return res.status(409).json({error:'Exam attempt is not active'});
    if(attempt.session_id&&attempt.session_id!==String(req.sessionID||''))return res.status(409).json({error:'Exam is active on another device'});
    const [recent]=await q("SELECT id FROM exam_security_events WHERE attempt_id=? AND event_type=? AND created_at>=DATE_SUB(NOW(),INTERVAL 2 SECOND) LIMIT 1",[attempt.id,eventType]);
    if(recent.length)return res.json({ok:true,recorded:false});
    await q('INSERT INTO exam_security_events(attempt_id,exam_id,user_id,event_type,source) VALUES(?,?,?,?,?)',[attempt.id,examId,req.session.userId,eventType,source||null]);
    await audit(req,'EXAM_SCREENSHOT_ATTEMPT','exam_attempt',attempt.id,{examId,eventType,source});
    res.json({ok:true,recorded:true});
  }catch(e){console.error('Exam security event failed:',e);res.status(500).json({error:'Could not record exam security event'});}
});

app.post('/api/exams/:id/lock',requireAuth,async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid exam'});
  const reason=String(req.body?.reason||'LEFT_EXAM').slice(0,60);
  const answers=req.body?.answers&&typeof req.body.answers==='object'&&!Array.isArray(req.body.answers)?req.body.answers:{};
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute(`
      SELECT a.id,a.user_id,a.status,e.duration_minutes
      FROM exam_attempts a JOIN exams e ON e.id=a.exam_id
      WHERE a.exam_id=? AND a.user_id=? LIMIT 1 FOR UPDATE
    `,[id,req.session.userId]);
    const attempt=rows[0];
    if(!attempt){await conn.rollback();return res.status(404).json({error:'Exam attempt not found'});}
    const [deviceRows]=await conn.execute('SELECT session_id FROM exam_attempt_devices WHERE attempt_id=? LIMIT 1',[attempt.id]);
    if(deviceRows[0]&&deviceRows[0].session_id!==String(req.sessionID||'')){
      await conn.rollback();
      return res.status(409).json({error:'This exam is active on another device.',examInUse:true});
    }
    if(attempt.status!=='STARTED'){
      await conn.commit();
      return res.json({ok:true,status:attempt.status});
    }
    const [questions]=await conn.execute('SELECT id FROM exam_questions WHERE exam_id=?',[id]);
    const validIds=new Set(questions.map(x=>String(x.id)));
    for(const [questionId,value] of Object.entries(answers)){
      if(!validIds.has(String(questionId)))continue;
      const answer=String(value??'').slice(0,20000);
      await conn.execute('INSERT INTO exam_answers(attempt_id,question_id,answer_text,is_correct,points_awarded) VALUES(?,?,?,NULL,0) ON DUPLICATE KEY UPDATE answer_text=VALUES(answer_text)',[attempt.id,Number(questionId),answer]);
    }
    const [locked]=await conn.execute(`
      UPDATE exam_attempts a JOIN exams e ON e.id=a.exam_id
      SET a.status='LOCKED',a.lock_reason=?,
          a.paused_remaining_ms=CASE
            WHEN e.duration_minutes IS NULL THEN NULL
            ELSE GREATEST(0,e.duration_minutes*60000-TIMESTAMPDIFF(MICROSECOND,a.started_at,NOW())/1000)
          END
      WHERE a.id=? AND a.status='STARTED'
    `,[reason,attempt.id]);
    await conn.commit();
    if(Number(locked?.affectedRows||0)){
      await q('INSERT INTO exam_security_events(attempt_id,exam_id,user_id,event_type,source) VALUES(?,?,?,?,?)',[attempt.id,id,attempt.user_id,reason,'AUTO_LOCK']);
      await audit(req,'EXAM_LOCKED','exam',id,{attemptId:attempt.id,reason});
      pushGlobalEvent('data-changed',{path:'/api/exams/'+id+'/lock',method:'POST',examId:id,attemptId:attempt.id});
      pushUserEvent(attempt.user_id,'exam-locked',{examId:id,attemptId:attempt.id,status:'LOCKED',reason});
    }
    res.json({ok:true,status:'LOCKED'});
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Exam lock failed:',e);
    res.status(500).json({error:'Could not lock this exam attempt'});
  }finally{conn.release();}
});

const examPhotoUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:2*1024*1024},fileFilter:(req,file,cb)=>cb(null,['image/jpeg','image/webp','image/png'].includes(file.mimetype))});
app.post('/api/exams/:id/questions/:questionId/image',requireAuth,examPhotoUpload.single('image'),async(req,res)=>{
  const examId=Number(req.params.id),questionId=Number(req.params.questionId);
  if(!req.file)return res.status(400).json({error:'Please take or choose a photo'});
  const [attemptRows]=await q("SELECT a.id,a.status,d.session_id FROM exam_attempts a LEFT JOIN exam_attempt_devices d ON d.attempt_id=a.id WHERE a.exam_id=? AND a.user_id=? LIMIT 1",[examId,req.session.userId]);
  const attempt=attemptRows[0];
  if(attempt?.session_id&&attempt.session_id!==String(req.sessionID||''))return res.status(409).json({error:'This exam is active on another device.',examInUse:true});
  if(!attempt||attempt.status!=='STARTED')return res.status(403).json({error:'Exam attempt is locked or no longer editable'});
  const [questionRows]=await q("SELECT id FROM exam_questions WHERE id=? AND exam_id=? AND question_type='LONG' LIMIT 1",[questionId,examId]);
  if(!questionRows[0])return res.status(404).json({error:'Long-answer question not found'});
  await q("INSERT INTO exam_answers(attempt_id,question_id,answer_text,image_data,image_mime_type,image_size_bytes,is_correct,points_awarded) VALUES(?,?,NULL,?,?,?,NULL,0) ON DUPLICATE KEY UPDATE image_data=VALUES(image_data),image_mime_type=VALUES(image_mime_type),image_size_bytes=VALUES(image_size_bytes)",[attempt.id,questionId,req.file.buffer,req.file.mimetype,req.file.size]);
  res.json({ok:true,sizeBytes:req.file.size});
});
app.get('/api/exams/:id/questions/:questionId/image',requireAuth,async(req,res)=>{
  const [rows]=await q("SELECT ea.image_data,ea.image_mime_type FROM exam_answers ea JOIN exam_attempts a ON a.id=ea.attempt_id JOIN exam_questions qn ON qn.id=ea.question_id WHERE a.exam_id=? AND a.user_id=? AND qn.id=? LIMIT 1",[Number(req.params.id),req.session.userId,Number(req.params.questionId)]);
  if(!rows[0]?.image_data)return res.status(404).end();
  res.setHeader('Content-Type',rows[0].image_mime_type||'image/jpeg');res.setHeader('Cache-Control','private,no-store');res.send(rows[0].image_data);
});
app.get('/api/admin/exams/:examId/submissions/:attemptId/questions/:questionId/image',requirePermission('MANAGE_EXAMS'),async(req,res)=>{
  const examId=Number(req.params.examId),attemptId=Number(req.params.attemptId),questionId=Number(req.params.questionId);
  try{await assertTeacherOwner(req,'exams',examId)}catch(e){return res.status(e.statusCode||403).json({error:e.message})}
  const [rows]=await q("SELECT ea.image_data,ea.image_mime_type FROM exam_answers ea JOIN exam_attempts a ON a.id=ea.attempt_id WHERE a.exam_id=? AND a.id=? AND ea.question_id=? LIMIT 1",[examId,attemptId,questionId]);
  if(!rows[0]?.image_data)return res.status(404).end();
  res.setHeader('Content-Type',rows[0].image_mime_type||'image/jpeg');res.setHeader('Cache-Control','private,no-store');res.send(rows[0].image_data);
});

app.put('/api/exams/:id/save',requireAuth,async(req,res)=>{
  const id=Number(req.params.id),answers=req.body?.answers||{};
  if(!Number.isSafeInteger(id)||!answers||typeof answers!=='object'||Array.isArray(answers))return res.status(400).json({error:'Invalid answers'});
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute('SELECT id,status FROM exam_attempts WHERE exam_id=? AND user_id=? LIMIT 1 FOR UPDATE',[id,req.session.userId]);
    const attempt=rows[0];
    if(!attempt){await conn.rollback();return res.status(404).json({error:'Exam attempt not found'});}
    const [device]=await conn.execute('SELECT session_id FROM exam_attempt_devices WHERE attempt_id=? LIMIT 1',[attempt.id]);
    if(device[0]&&device[0].session_id!==String(req.sessionID||'')){await conn.rollback();return res.status(409).json({error:'This exam is active on another device.',examInUse:true});}
    if(attempt.status!=='STARTED'){await conn.rollback();return res.status(403).json({error:'This exam is locked or no longer editable',examLocked:attempt.status==='LOCKED'});}
    const [questions]=await conn.execute('SELECT id FROM exam_questions WHERE exam_id=?',[id]);
    const validIds=new Set(questions.map(x=>String(x.id)));
    for(const [questionId,value] of Object.entries(answers)){
      if(!validIds.has(String(questionId)))continue;
      const answer=String(value??'').slice(0,20000);
      await conn.execute('INSERT INTO exam_answers(attempt_id,question_id,answer_text,is_correct,points_awarded) VALUES(?,?,?,NULL,0) ON DUPLICATE KEY UPDATE answer_text=VALUES(answer_text)',[attempt.id,Number(questionId),answer]);
    }
    await conn.commit();
    const grading=await gradeAndMaybeFinalizeExamAttempt(attempt.id,false);
    res.json({ok:true,savedAt:new Date().toISOString(),status:grading?.status||attempt.status,score:grading?.score??null,autoSubmitted:!!grading?.auto});
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Exam autosave failed:',e);
    res.status(500).json({error:'Could not save exam answers'});
  }finally{conn.release();}
});

app.post('/api/exams/:id/submit',requireAuth,async(req,res)=>{
  const id=Number(req.params.id),answers=req.body?.answers||{};
  if(!Number.isSafeInteger(id)||!answers||typeof answers!=='object'||Array.isArray(answers))return res.status(400).json({error:'Invalid submission'});
  const conn=await pool.getConnection();
  let attempt=null,score=0,total=0,percent=0;
  try{
    await conn.beginTransaction();
    const [rows]=await conn.execute(`
      SELECT a.*,e.ends_at,e.duration_minutes
      FROM exam_attempts a JOIN exams e ON e.id=a.exam_id
      WHERE a.exam_id=? AND a.user_id=? LIMIT 1 FOR UPDATE
    `,[id,req.session.userId]);
    attempt=rows[0];
    if(!attempt){await conn.rollback();return res.status(404).json({error:'Exam attempt not found'});}
    const [device]=await conn.execute('SELECT session_id FROM exam_attempt_devices WHERE attempt_id=? LIMIT 1',[attempt.id]);
    if(device[0]&&device[0].session_id!==String(req.sessionID||'')){await conn.rollback();return res.status(409).json({error:'This exam is active on another device.',examInUse:true});}
    if(attempt.status==='LOCKED'){await conn.rollback();return res.status(423).json({error:'Exam is locked. A Teacher must unlock it before submission.',examLocked:true});}
    if(attempt.status!=='STARTED'){await conn.rollback();return res.status(400).json({error:'Exam already submitted'});}
    const started=new Date(attempt.started_at).getTime();
    const deadline=Math.min(...[
      attempt.ends_at?cairoEpoch(attempt.ends_at):Infinity,
      attempt.duration_minutes?started+Number(attempt.duration_minutes)*60000:Infinity
    ]);
    if(Date.now()>=deadline){
      await conn.rollback();
      await gradeAndMaybeFinalizeExamAttempt(attempt.id,false);
      return res.status(403).json({error:'Time is over. The exam was submitted automatically.'});
    }
    const [questions]=await conn.execute('SELECT * FROM exam_questions WHERE exam_id=? ORDER BY sort_order',[id]);
    const [savedRows]=await conn.execute('SELECT question_id,answer_text,image_size_bytes FROM exam_answers WHERE attempt_id=?',[attempt.id]);
    const mergedAnswers=Object.fromEntries(savedRows.map(x=>[String(x.question_id),String(x.answer_text??'')]));
    const photoAnswerIds=new Set(savedRows.filter(x=>Number(x.image_size_bytes)>0).map(x=>Number(x.question_id)));
    Object.assign(mergedAnswers,answers);
    for(const qn of questions){
      const answer=String(mergedAnswers[String(qn.id)]??'').trim();
      let correct=null,awarded=0;
      const hasAnswer=!!answer||(qn.question_type==='LONG'&&photoAnswerIds.has(Number(qn.id)));
      if(!hasAnswer)correct=false;
      if((qn.question_type==='MCQ'||qn.question_type==='TRUE_FALSE')&&qn.correct_answer!==null){
        correct=answer?answer.toLowerCase()===String(qn.correct_answer).trim().toLowerCase():false;
        awarded=correct?Number(qn.points):0;
      }
      await conn.execute('INSERT INTO exam_answers(attempt_id,question_id,answer_text,is_correct,points_awarded) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE answer_text=VALUES(answer_text),is_correct=VALUES(is_correct),points_awarded=VALUES(points_awarded)',[attempt.id,qn.id,answer,correct,awarded]);
      score+=awarded;
    }
    total=questions.reduce((n,x)=>n+Number(x.points||0),0);
    percent=total?Math.round(score/total*100):0;
    const [updated]=await conn.execute("UPDATE exam_attempts SET status='SUBMITTED',score=?,submitted_at=NOW() WHERE id=? AND status='STARTED'",[score,attempt.id]);
    if(!Number(updated?.affectedRows||0)){await conn.rollback();return res.status(409).json({error:'Exam state changed. Please reopen the Exam Center.'});}
    await conn.commit();
  }catch(e){
    try{await conn.rollback()}catch{}
    console.error('Exam submission failed:',e);
    return res.status(500).json({error:'Could not submit the exam'});
  }finally{conn.release();}
  await audit(req,'EXAM_SUBMITTED','exam',id,{score,total,percent});
  const [examOwner]=await q('SELECT title FROM exams WHERE id=? LIMIT 1',[id]);
  if(examOwner[0]){
    const [teachers]=await q("SELECT id FROM users WHERE status='ACTIVE' AND id<>? AND (role='TEACHER' OR is_super_admin=1)",[req.session.userId]);
    await notifyUsers(teachers.map(x=>x.id),{type:'exam_submission',title:'Exam Submission',body:((await userById(req.session.userId))?.display_name||'A student')+' submitted '+examOwner[0].title,entityId:id,url:'/?view=exams&id='+id});
  }
  pushGlobalEvent('data-changed',{path:'/api/exams/'+id+'/submit',method:'POST',examId:id,attemptId:attempt.id,userId:req.session.userId});
  pushUserEvent(req.session.userId,'exam-submitted',{examId:id,attemptId:attempt.id,status:'SUBMITTED'});
  res.json({ok:true,score,total,percent});
});

app.get('/api/exams/:id/answers',requireAuth,async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid exam'});
  const [attemptRows]=await q('SELECT a.id,a.status,a.score,a.submitted_at,e.title FROM exam_attempts a JOIN exams e ON e.id=a.exam_id WHERE a.exam_id=? AND a.user_id=? ORDER BY a.submitted_at DESC,a.started_at DESC,a.id DESC LIMIT 1',[id,req.session.userId]);
  if(!attemptRows[0])return res.status(404).json({error:'No exam submission yet'});
  if(attemptRows[0].status!=='SUBMITTED')return res.status(400).json({error:'Exam has not been submitted yet'});
  const [questions]=await q(`SELECT q.id,q.question_text,q.question_type,q.options_json,q.correct_answer,q.correct_answer AS auto_correct_answer,q.points, ans.answer_text,ans.is_correct,ans.points_awarded,ans.teacher_correct_answer,ans.image_size_bytes, CASE WHEN ans.is_correct IS NULL THEN 0 ELSE 1 END AS graded
    FROM exam_questions q LEFT JOIN exam_answers ans ON ans.question_id=q.id AND ans.attempt_id=?
    WHERE q.exam_id=? ORDER BY q.sort_order`,[attemptRows[0].id,id]);
  const total=questions.reduce((n,x)=>n+Number(x.points||0),0);
  const score=questions.reduce((n,x)=>n+(x.is_correct===1||x.is_correct===true?Number(x.points||0):0),0);
  res.json({attempt:attemptRows[0],score,total,percent:total?Math.round(score/total*100):0,questions:questions.map(x=>({...x,options_json:typeof x.options_json==='string'?(JSON.parse(x.options_json||'[]')):(x.options_json||[])}))});
});


/* ===== B4 RESET / ACCOUNTS / ATTENDANCE / BADGES / DEVELOPERS / TEACHER CHAT ===== */
app.post('/api/auth/forgot-password',async(req,res)=>{res.json({ok:true,whatsapp:'https://wa.me/201023019916'});});

app.get('/api/admin/accounts',requirePermission('MANAGE_ACCOUNTS'),async(req,res)=>{
  const [rows]=await q(`SELECT u.id,u.display_name,u.official_name,u.role,u.is_super_admin,u.status,u.student_id,u.teacher_id,u.avatar_url,
    EXISTS(SELECT 1 FROM linked_accounts l WHERE l.user_id=u.id AND l.provider='GOOGLE') google_linked,
    (SELECT l.provider_email FROM linked_accounts l WHERE l.user_id=u.id AND l.provider='GOOGLE' ORDER BY l.created_at DESC LIMIT 1) google_email,
    COALESCE(s.student_code,t.teacher_code) identity_code,COALESCE(ak.key_preview,'') activation_key_preview
    FROM users u LEFT JOIN students s ON s.id=u.student_id LEFT JOIN teachers t ON t.id=u.teacher_id
    LEFT JOIN activation_keys ak ON ak.used_user_id=u.id ORDER BY u.display_name`);
  res.json({accounts:rows});
});
app.post('/api/admin/accounts/:id/one-time-link',requirePermission('MANAGE_ACCOUNTS'),async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid account'});
  const [users]=await q("SELECT id,role,status,is_super_admin FROM users WHERE id=? LIMIT 1",[id]);
  const target=users[0];
  if(!target)return res.status(404).json({error:'Account not found'});
  if(target.role!=='STUDENT'||Number(target.is_super_admin)===1)return res.status(400).json({error:'One-time links are only available for student accounts'});
  if(target.status!=='ACTIVE')return res.status(400).json({error:'This account is not active'});
  const token=crypto.randomBytes(32).toString('base64url');
  const hash=crypto.createHash('sha256').update(token).digest('hex');
  await q('DELETE FROM b4_account_link_tokens WHERE user_id=? AND used_at IS NULL',[id]);
  await q('INSERT INTO b4_account_link_tokens(user_id,token_hash,expires_at,created_by) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 15 MINUTE),?)',[id,hash,req.session.userId]);
  await audit(req,'STUDENT_ACCOUNT_LINK_CREATED','user',id,{expiresInMinutes:15});
  res.json({ok:true,token,expiresInMinutes:15});
});
app.post('/api/auth/account-link/:token',async(req,res)=>{
  const token=String(req.params.token||'');
  if(!/^[A-Za-z0-9_-]{40,60}$/.test(token))return res.status(400).json({error:'Invalid account link'});
  const hash=crypto.createHash('sha256').update(token).digest('hex');
  const conn=await pool.getConnection();
  try{
    await conn.beginTransaction();
    const [used]=await conn.execute("UPDATE b4_account_link_tokens SET used_at=NOW() WHERE token_hash=? AND used_at IS NULL AND expires_at>NOW()",[hash]);
    if(!used.affectedRows){await conn.rollback();return res.status(410).json({error:'This account link is invalid, expired, or already used'});}
    const [rows]=await conn.execute("SELECT u.id,u.role,u.status,u.session_version FROM b4_account_link_tokens t JOIN users u ON u.id=t.user_id WHERE t.token_hash=? LIMIT 1",[hash]);
    const user=rows[0];
    if(!user||user.role!=='STUDENT'||user.status!=='ACTIVE'){await conn.rollback();return res.status(410).json({error:'This student account is unavailable'});}
    await conn.commit();
    await new Promise((resolve,reject)=>req.session.regenerate(err=>err?reject(err):resolve()));
    req.session.userId=user.id;
    req.session.sessionVersion=Number(user.session_version||0);
    await new Promise((resolve,reject)=>req.session.save(err=>err?reject(err):resolve()));
    res.json({ok:true});
  }catch(e){try{await conn.rollback()}catch{};console.error('One-time account link failed:',e);res.status(500).json({error:'Could not open this account link'});}
  finally{conn.release();}
});

app.delete('/api/admin/accounts/:id',requirePermission('MANAGE_ACCOUNTS'),async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id)) return res.status(400).json({error:'Invalid account'});
  const [rows]=await q('SELECT id,role,is_super_admin,display_name FROM users WHERE id=? LIMIT 1',[id]);
  if(!rows[0]) return res.status(404).json({error:'Account not found'});
  if(Number(id)===Number(req.session.userId)) return res.status(400).json({error:'You cannot delete your own account'});
  if(Number(rows[0].is_super_admin)===1){
    const [actor]=await q('SELECT is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);
    if(!Number(actor[0]?.is_super_admin)) return res.status(403).json({error:'Only Super Admin can delete a Super Admin account'});
  }
  await audit(req,'ACCOUNT_DELETED','user',id,{display_name:rows[0].display_name});
  await q('DELETE FROM users WHERE id=?',[id]);
  res.json({ok:true});
});

app.post('/api/admin/accounts/:id/reset-password',requirePermission('MANAGE_ACCOUNTS'),async(req,res)=>{
  const id=Number(req.params.id);
  const newPassword=String(req.body?.newPassword||'');
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid account'});
  if(newPassword.length<8)return res.status(400).json({error:'Password must be at least 8 characters'});
  const [u]=await q('SELECT id,display_name FROM users WHERE id=? LIMIT 1',[id]);
  if(!u[0])return res.status(404).json({error:'Account not found'});
  await q('UPDATE users SET password_hash=?,session_version=session_version+1 WHERE id=?',[await bcrypt.hash(newPassword,12),id]);
  await audit(req,'PASSWORD_RESET','user',id,{display_name:u[0].display_name});
  res.json({ok:true});
});
app.post('/api/admin/accounts/:id/end-session',requirePermission('MANAGE_ACCOUNTS'),async(req,res)=>{
  const id=Number(req.params.id); const [r]=await q('UPDATE users SET session_version=session_version+1 WHERE id=?',[id]); if(!r.affectedRows)return res.status(404).json({error:'Account not found'}); await audit(req,'SESSION_ENDED','user',id); res.json({ok:true});
});

app.get('/api/admin/badges',requirePermission('MANAGE_BADGES'),async(req,res)=>{
  const [badges]=await q('SELECT id,name,description,created_at FROM b4_badges ORDER BY created_at DESC');
  const [people]=await q(`SELECT u.id,u.display_name,u.role,ub.badge_id FROM users u LEFT JOIN b4_user_badges ub ON ub.user_id=u.id WHERE u.status='ACTIVE' ORDER BY u.display_name`);
  res.json({badges,people});
});
app.post('/api/admin/badges',requirePermission('MANAGE_BADGES'),async(req,res)=>{
  const name=String(req.body?.name||'').trim(),description=String(req.body?.description||'').trim();if(!name)return res.status(400).json({error:'Badge name is required'});
  const [r]=await q('INSERT INTO b4_badges(name,description) VALUES(?,?)',[name,description||null]); await audit(req,'BADGE_CREATED','badge',r.insertId);res.json({ok:true,id:r.insertId});
});
app.patch('/api/admin/badges/:id',requirePermission('MANAGE_BADGES'),async(req,res)=>{
  const id=Number(req.params.id),name=String(req.body?.name||'').trim(),description=String(req.body?.description||'').trim();
  if(!Number.isSafeInteger(id)||!name)return res.status(400).json({error:'Badge name is required'});
  const [r]=await q('UPDATE b4_badges SET name=?,description=? WHERE id=?',[name,description||null,id]);
  if(!r.affectedRows)return res.status(404).json({error:'Badge not found'});
  await audit(req,'BADGE_UPDATED','badge',id,{name});
  res.json({ok:true});
});
app.post('/api/admin/badges/:id/icon',requirePermission('MANAGE_BADGES'),imageUpload.single('file'),async(req,res)=>{
  if(!req.file)return res.status(400).json({error:'Image required'}); const id=Number(req.params.id);
  await q('UPDATE b4_badges SET icon_mime=?,icon_data=? WHERE id=?',[req.file.mimetype,req.file.buffer,id]);res.json({ok:true});
});
app.get('/api/badges/:id/icon',async(req,res)=>{const [r]=await q('SELECT icon_mime,icon_data FROM b4_badges WHERE id=? LIMIT 1',[Number(req.params.id)]);if(!r[0]||!r[0].icon_data)return res.status(404).end();res.setHeader('Content-Type',r[0].icon_mime);res.setHeader('Cache-Control','public,max-age=300');res.send(r[0].icon_data);});
app.post('/api/admin/badges/assign',requirePermission('MANAGE_BADGES'),async(req,res)=>{const uid=Number(req.body?.userId),bid=Number(req.body?.badgeId);await q('INSERT IGNORE INTO b4_user_badges(user_id,badge_id,assigned_by) VALUES(?,?,?)',[uid,bid,req.session.userId]);await audit(req,'BADGE_ASSIGNED','user',uid,{badgeId:bid});res.json({ok:true});});
app.delete('/api/admin/badges/assign',requirePermission('MANAGE_BADGES'),async(req,res)=>{await q('DELETE FROM b4_user_badges WHERE user_id=? AND badge_id=?',[Number(req.body?.userId),Number(req.body?.badgeId)]);res.json({ok:true});});
app.delete('/api/admin/badges/:id',requirePermission('MANAGE_BADGES'),async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isSafeInteger(id))return res.status(400).json({error:'Invalid badge'});
  const [badge]=await q('SELECT id,name FROM b4_badges WHERE id=? LIMIT 1',[id]);
  if(!badge[0])return res.status(404).json({error:'Badge not found'});
  await q('DELETE FROM b4_user_badges WHERE badge_id=?',[id]);
  await q('DELETE FROM b4_badges WHERE id=?',[id]);
  await audit(req,'BADGE_DELETED','badge',id,{name:badge[0].name});
  res.json({ok:true});
});

app.get('/api/admin/developers',requirePermission('MANAGE_DEVELOPERS'),async(req,res)=>{const [developers]=await q('SELECT id,name,title,title2,link_url,created_at,IF(image_data IS NULL,NULL,CONCAT("/api/developers/",id,"/avatar")) avatar_url FROM b4_developers ORDER BY id DESC');res.json({developers});});
app.post('/api/admin/developers',requirePermission('MANAGE_DEVELOPERS'),async(req,res)=>{const title=String(req.body?.title||'').trim(),title2=String(req.body?.title2||'').trim(),name=String(req.body?.name||'').trim(),linkUrl=String(req.body?.linkUrl||'').trim();if(!name)return res.status(400).json({error:'Developer name required'});const [r]=await q('INSERT INTO b4_developers(name,title,title2,link_url) VALUES(?,?,?,?)',[name,title||null,title2||null,linkUrl||null]);await audit(req,'DEVELOPER_CREATED','developer',r.insertId);res.json({ok:true,id:r.insertId});});
app.patch('/api/admin/developers/:id',requirePermission('MANAGE_DEVELOPERS'),async(req,res)=>{const id=Number(req.params.id),title=String(req.body?.title||'').trim(),title2=String(req.body?.title2||'').trim(),name=String(req.body?.name||'').trim(),linkUrl=String(req.body?.linkUrl||'').trim(),extraFields=Array.isArray(req.body?.extraFields)?req.body.extraFields.map(x=>({label:String(x?.label||'').trim(),value:String(x?.value||'').trim()})).filter(x=>x.label&&x.value):[];if(!name)return res.status(400).json({error:'Name required'});await q('UPDATE b4_developers SET name=?,title=?,title2=?,link_url=? WHERE id=?',[name,title||null,title2||null,linkUrl||null,id]);await audit(req,'DEVELOPER_UPDATED','developer',id);res.json({ok:true});});
app.delete('/api/admin/developers/:id',requirePermission('MANAGE_DEVELOPERS'),async(req,res)=>{await q('DELETE FROM b4_developers WHERE id=?',[Number(req.params.id)]);res.json({ok:true});});
app.post('/api/admin/developers/:id/avatar',requirePermission('MANAGE_DEVELOPERS'),imageUpload.single('file'),async(req,res)=>{if(!req.file)return res.status(400).json({error:'Image required'});try{const compressed=await compressAvatarBuffer(req.file.buffer);await q('UPDATE b4_developers SET image_mime=?,image_data=? WHERE id=?',['image/webp',compressed,Number(req.params.id)]);res.json({ok:true});}catch(e){res.status(400).json({error:'Invalid image or unsupported format'});}});
app.get('/api/developers/:id/avatar',async(req,res)=>{const [r]=await q('SELECT image_mime,image_data FROM b4_developers WHERE id=?',[Number(req.params.id)]);if(!r[0]||!r[0].image_data)return res.status(404).end();res.setHeader('Content-Type',r[0].image_mime);res.send(r[0].image_data);});

async function teacherOnly(req,res,next){if(!req.session.userId)return res.status(401).json({error:'Login required'});const [u]=await q('SELECT role,is_super_admin,status FROM users WHERE id=?',[req.session.userId]);if(!u[0]||u[0].status!=='ACTIVE')return res.status(401).json({error:'Account disabled'});if(!Number(u[0].is_super_admin)&&u[0].role!=='TEACHER'&&!(await getPermissionCodes(req.session.userId)).includes('MANAGE_TEACHER_CHAT'))return res.status(403).json({error:'Teacher chat only'});next();}
app.get('/api/teacher-chat/stream',teacherOnly,async(req,res)=>{res.status(200).set({'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-cache, no-transform','Connection':'keep-alive','X-Accel-Buffering':'no'});res.flushHeaders?.();const client={res,userId:req.session.userId};teacherChatStreams.add(client);res.write(': connected\\n\\n');const cleanup=()=>teacherChatStreams.delete(client);res.on('close',cleanup);res.on('error',cleanup);});
app.get('/api/teacher-chat/messages',teacherOnly,async(req,res)=>{const [rows]=await q('SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name FROM b4_teacher_messages m LEFT JOIN users u ON u.id=m.user_id LEFT JOIN b4_teacher_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id WHERE m.deleted_at IS NULL ORDER BY m.created_at DESC LIMIT 100');rows.reverse();const messages=await attachChatReceiptStats('teacher',rows);res.json({messages});});
app.post('/api/teacher-chat/messages',teacherOnly,async(req,res)=>{const body=String(req.body?.body||'').trim(),replyToId=req.body?.replyToId?Number(req.body.replyToId):null;if(!body||body.length>4000)return res.status(400).json({error:'Message is empty or too long'});if(replyToId){const [reply]=await q('SELECT id FROM b4_teacher_messages WHERE id=? AND deleted_at IS NULL LIMIT 1',[replyToId]);if(!reply[0])return res.status(400).json({error:'Reply target not found'});}const [r]=await q('INSERT INTO b4_teacher_messages(user_id,body,reply_to_id) VALUES(?,?,?)',[req.session.userId,body,replyToId||null]);const [rows]=await q('SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name FROM b4_teacher_messages m JOIN users u ON u.id=m.user_id LEFT JOIN b4_teacher_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id WHERE m.id=?',[r.insertId]);await seedChatReceipts('teacher',r.insertId,req.session.userId);const [receiptMessage]=await attachChatReceiptStats('teacher',[rows[0]]);
  if(replyToId){
    const [target]=await q('SELECT user_id FROM b4_teacher_messages WHERE id=? LIMIT 1',[replyToId]);
    if(target[0]?.user_id && Number(target[0].user_id)!==Number(req.session.userId)) await createNotification(target[0].user_id,{type:'teacher_chat_reply',title:'Reply to your teacher message',body:(rows[0].display_name||'Someone')+': '+String(rows[0].body||'').slice(0,180),entityId:r.insertId,url:'/?view=teacherChat'});
  }
  const [teacherRecipients]=await q("SELECT id FROM users WHERE status='ACTIVE' AND id<>? AND (role='TEACHER' OR is_super_admin=1)",[req.session.userId]);await notifyUsers(teacherRecipients.map(x=>x.id),{type:'teacher_chat_message',title:'New Teacher Chat Message',body:(rows[0].display_name||'Someone')+': '+String(rows[0].body||'').slice(0,180),entityId:r.insertId,url:'/?view=teacherChat'});await audit(req,'TEACHER_CHAT_MESSAGE','teacher_chat',r.insertId);res.json({message:receiptMessage});pushTeacherChatEvent('teacher-chat',{type:'created',message:receiptMessage});});
app.patch('/api/teacher-chat/messages/:id',teacherOnly,async(req,res)=>{const id=Number(req.params.id),body=String(req.body?.body||'').trim();if(!Number.isSafeInteger(id)||!body||body.length>4000)return res.status(400).json({error:'Invalid message'});const [rows]=await q('SELECT id,user_id,body,deleted_at FROM b4_teacher_messages WHERE id=? LIMIT 1',[id]);const m=rows[0];if(!m)return res.status(404).json({error:'Message not found'});if(m.deleted_at)return res.status(400).json({error:'Deleted message cannot be edited'});const permissions=await getPermissionCodes(req.session.userId);const canEdit=Number(m.user_id)===Number(req.session.userId)||permissions.includes('MANAGE_TEACHER_CHAT');if(!canEdit)return res.status(403).json({error:'Permission denied'});if(body===m.body)return res.status(400).json({error:'No changes made'});await q('INSERT INTO b4_teacher_message_edits(message_id,editor_user_id,old_body,new_body) VALUES(?,?,?,?)',[id,req.session.userId,m.body,body]);await q('UPDATE b4_teacher_messages SET body=?,edited_at=NOW() WHERE id=?',[body,id]);await audit(req,'TEACHER_CHAT_MESSAGE_EDITED','teacher_chat',id,{old_body:m.body,new_body:body});const [updated]=await q('SELECT m.id,m.body,m.created_at,m.edited_at,m.user_id,m.reply_to_id,u.display_name,u.avatar_url,rm.body reply_body,ru.display_name reply_display_name FROM b4_teacher_messages m JOIN users u ON u.id=m.user_id LEFT JOIN b4_teacher_messages rm ON rm.id=m.reply_to_id LEFT JOIN users ru ON ru.id=rm.user_id WHERE m.id=?',[id]);const [updatedMessage]=await attachChatReceiptStats('teacher',[updated[0]]);res.json({message:updatedMessage});pushTeacherChatEvent('teacher-chat',{type:'updated',message:updatedMessage});});
app.delete('/api/teacher-chat/messages/:id',teacherOnly,async(req,res)=>{const id=Number(req.params.id);const [rows]=await q('SELECT m.id,m.user_id,m.body,m.created_at,m.deleted_at,u.display_name owner_name FROM b4_teacher_messages m LEFT JOIN users u ON u.id=m.user_id WHERE m.id=? LIMIT 1',[id]);const m=rows[0];if(!m)return res.status(404).json({error:'Message not found'});const permissions=await getPermissionCodes(req.session.userId);const canDelete=Number(m.user_id)===Number(req.session.userId)||permissions.includes('MANAGE_TEACHER_CHAT');if(!canDelete)return res.status(403).json({error:'Permission denied'});if(m.deleted_at)return res.json({ok:true});await q('UPDATE b4_teacher_messages SET deleted_at=NOW(),deleted_by=? WHERE id=?',[req.session.userId,id]);const [deleter]=await q('SELECT display_name,role,is_super_admin FROM users WHERE id=? LIMIT 1',[req.session.userId]);await audit(req,'TEACHER_CHAT_MESSAGE_DELETED','teacher_chat',id,{message_id:id,message_owner:m.owner_name||'Unknown',message_owner_user_id:m.user_id,message_content:m.body,created_at:m.created_at,deleted_at:new Date().toISOString(),deleted_by:deleter[0]?.display_name||'Unknown',deleted_by_user_id:req.session.userId,deleted_by_role:deleter[0]?.is_super_admin?'SUPER ADMIN':(deleter[0]?.role||'USER'),delete_type:Number(m.user_id)===Number(req.session.userId)?'OWNER':'ADMIN'});res.json({ok:true});pushTeacherChatEvent('teacher-chat',{type:'deleted',id});});
app.post('/api/teacher-chat/typing',teacherOnly,async(req,res)=>{if(req.body?.typing)await q('INSERT INTO b4_teacher_typing(user_id) VALUES(?) ON DUPLICATE KEY UPDATE updated_at=CURRENT_TIMESTAMP',[req.session.userId]);else await q('DELETE FROM b4_teacher_typing WHERE user_id=?',[req.session.userId]);res.json({ok:true});});
app.get('/api/teacher-chat/typing',teacherOnly,async(req,res)=>{await q('DELETE FROM b4_teacher_typing WHERE updated_at<(NOW()-INTERVAL 5 SECOND)');const [rows]=await q('SELECT t.user_id,u.display_name FROM b4_teacher_typing t JOIN users u ON u.id=t.user_id ORDER BY t.updated_at DESC');res.json({users:rows});});

app.get('/api/admin/developers/public',async(req,res)=>{const [developers]=await q('SELECT id,name,title,title2,link_url,created_at,IF(image_data IS NULL,NULL,CONCAT("/api/developers/",id,"/avatar")) avatar_url FROM b4_developers ORDER BY id DESC');res.json({developers});});

// One-time migration: device push notifications must be OFF until each user explicitly enables them.
async function migratePushDefaultOff(){
  await q("CREATE TABLE IF NOT EXISTS b4_notification_migrations(migration_key VARCHAR(100) PRIMARY KEY,applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
  const [r]=await q("INSERT IGNORE INTO b4_notification_migrations(migration_key) VALUES('push_default_off_v1')");
  if(Number(r.affectedRows)===1){
    await q("UPDATE notification_settings SET push_enabled=0");
    await q("DELETE FROM push_subscriptions");
    console.log('Notification migration: push notifications reset to OFF for all users');
  }
}


/* Scheduled school-day end push notification (Egypt local time).
   Sunday-Wednesday: 15:30; Thursday: 14:40; Friday/Saturday: no notification.
   A MySQL advisory lock and unique local date prevent duplicate sends across instances. */
function egyptLocalParts(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-US',{
    timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',
    weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  }).formatToParts(date);
  const get=k=>parts.find(p=>p.type===k)?.value||'';
  return {date:get('year')+'-'+get('month')+'-'+get('day'),weekday:get('weekday'),hour:Number(get('hour')),minute:Number(get('minute'))};
}
let schoolEndCheckRunning=false;
async function checkSchoolEndPushSchedule(){
  if(schoolEndCheckRunning||!VAPID_READY)return;
  schoolEndCheckRunning=true;
  let hasLock=false;
  try{
    const local=egyptLocalParts();
    if(local.weekday==='Fri'||local.weekday==='Sat')return;
    const thursday=local.weekday==='Thu';
    const targetMinutes=thursday?(14*60+40):(15*60+30);
    if(local.hour*60+local.minute<targetMinutes)return;

    await q("CREATE TABLE IF NOT EXISTS b4_school_end_push_log(school_date DATE PRIMARY KEY,weekday VARCHAR(3) NOT NULL,scheduled_time CHAR(5) NOT NULL,recipient_count INT NOT NULL DEFAULT 0,sent_count INT NOT NULL DEFAULT 0,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    const [lockRows]=await q("SELECT GET_LOCK('b4_school_end_push_schedule',0) acquired");
    hasLock=Number(lockRows?.[0]?.acquired)===1;
    if(!hasLock)return;
    const [already]=await q('SELECT school_date FROM b4_school_end_push_log WHERE school_date=? LIMIT 1',[local.date]);
    if(already.length)return;

    const [users]=await q("SELECT DISTINCT u.id FROM users u JOIN notification_settings ns ON ns.user_id=u.id JOIN push_subscriptions ps ON ps.user_id=u.id WHERE u.status='ACTIVE' AND ns.push_enabled=1");
    let sentCount=0;
    for(const user of users){
      try{
        const result=await sendPushToUser(Number(user.id),{
          title:'انتهى اليوم الدراسي 🎉',
          body:'خلص يومنا الدراسي. نتمنى لكم يومًا سعيدًا!',
          url:'/?view=schedule',
          type:'system'
        });
        if(result?.ok)sentCount++;
      }catch(e){
        console.error('School-end push failed for user',user.id,String(e?.message||e));
      }
    }
    await q('INSERT IGNORE INTO b4_school_end_push_log(school_date,weekday,scheduled_time,recipient_count,sent_count) VALUES(?,?,?,?,?)',
      [local.date,local.weekday,thursday?'14:40':'15:30',users.length,sentCount]);
    console.log('School-end push schedule processed', {date:local.date,weekday:local.weekday,time:thursday?'14:40':'15:30',recipients:users.length,sent:sentCount});
  }catch(e){
    console.error('School-end push scheduler error:',e?.message||e);
  }finally{
    if(hasLock){try{await q("SELECT RELEASE_LOCK('b4_school_end_push_schedule')");}catch{}}
    schoolEndCheckRunning=false;
  }
}


async function saveClassroomDriveAttachment(accessToken,announcementId,driveFile){
  const fileId=String(driveFile?.id||'');if(!fileId)return null;
  const key='drive:'+fileId;
  const [existing]=await q('SELECT id FROM b4_classroom_attachments WHERE attachment_key=? LIMIT 1',[key]);
  if(existing[0])return Number(existing[0].id);
  const metaResponse=await fetch('https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId)+'?fields=id,name,mimeType,size,webViewLink',{headers:{Authorization:'Bearer '+accessToken}});
  const meta=await metaResponse.json();if(!metaResponse.ok)throw new Error(meta.error?.message||'Drive metadata request failed');
  const exportTypes={'application/vnd.google-apps.document':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.google-apps.spreadsheet':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.google-apps.presentation':'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
  const exportMime=exportTypes[meta.mimeType];
  // Keep PDFs in Google Drive and store only their metadata + viewing link in MySQL.
  if(meta.mimeType==='application/pdf'){
    const pdfUrl=String(meta.webViewLink||driveFile.alternateLink||'');
    if(!/^https:\/\//i.test(pdfUrl))throw new Error('PDF viewing link is unavailable');
    const pdfName=String(meta.name||driveFile.title||'PDF document').slice(0,250);
    await q('INSERT INTO b4_classroom_attachments(announcement_id,attachment_key,drive_file_id,title,original_name,mime_type,size_bytes,data,external_url) VALUES(?,?,?,?,?,\'application/pdf\',0,NULL,?) ON DUPLICATE KEY UPDATE announcement_id=VALUES(announcement_id),title=VALUES(title),original_name=VALUES(original_name),mime_type=VALUES(mime_type),size_bytes=0,data=NULL,external_url=VALUES(external_url)',[announcementId,key,fileId,pdfName,pdfName,pdfUrl]);
    const [savedPdf]=await q('SELECT id FROM b4_classroom_attachments WHERE attachment_key=? LIMIT 1',[key]);
    return savedPdf[0]?Number(savedPdf[0].id):null;
  }
  const downloadUrl=exportMime?'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId)+'/export?mimeType='+encodeURIComponent(exportMime):'https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(fileId)+'?alt=media';
  const response=await fetch(downloadUrl,{headers:{Authorization:'Bearer '+accessToken}});
  if(!response.ok)throw new Error('Drive download failed ('+response.status+')');
  if(Number(response.headers.get('content-length')||0)>15*1024*1024)throw new Error('File is larger than 15 MB');
  let buffer=Buffer.from(await response.arrayBuffer());if(buffer.length>15*1024*1024)throw new Error('File is larger than 15 MB');
  let mime=exportMime||meta.mimeType||'application/octet-stream';
  let name=String(meta.name||driveFile.title||'Classroom attachment').slice(0,250);
  if(exportMime){const ext=exportMime.includes('wordprocessingml')?'.docx':exportMime.includes('spreadsheetml')?'.xlsx':'.pptx';if(!name.toLowerCase().endsWith(ext))name+=ext;}
  if(mime.startsWith('image/')&&mime!=='image/gif'){
    try{const compressed=await sharp(buffer,{failOn:'error'}).rotate().resize({width:1920,height:1920,fit:'inside',withoutEnlargement:true}).webp({quality:78,effort:4}).toBuffer();if(compressed.length<buffer.length){buffer=compressed;mime='image/webp';name=name.replace(/\.[^.]+$/,'')+'.webp';}}
    catch(error){console.warn('Classroom image compression skipped:',error.message);}
  }
  await q('INSERT INTO b4_classroom_attachments(announcement_id,attachment_key,drive_file_id,title,original_name,mime_type,size_bytes,data,external_url) VALUES(?,?,?,?,?,?,?,?,NULL) ON DUPLICATE KEY UPDATE announcement_id=VALUES(announcement_id),title=VALUES(title),original_name=VALUES(original_name),mime_type=VALUES(mime_type),size_bytes=VALUES(size_bytes),data=VALUES(data)',[announcementId,key,fileId,name,String(meta.name||driveFile.title||name).slice(0,250),mime,buffer.length,buffer]);
  const [saved]=await q('SELECT id FROM b4_classroom_attachments WHERE attachment_key=? LIMIT 1',[key]);return saved[0]?Number(saved[0].id):null;
}

let classroomSyncRunning=false;
const classroomCreatorCacheGlobal=new Map();
async function syncGoogleClassroomAnnouncements(){
  if(classroomSyncRunning||!process.env.GOOGLE_CLIENT_ID||!process.env.GOOGLE_CLIENT_SECRET)return;
  classroomSyncRunning=true;let hasLock=false;
  try{
    const [locks]=await q("SELECT GET_LOCK('b4_google_classroom_sync',0) acquired");
    hasLock=Number(locks?.[0]?.acquired)===1;if(!hasLock)return;
    const [rows]=await q('SELECT refresh_token_enc,course_id,last_synced_at,last_error FROM b4_classroom_connection WHERE id=1 LIMIT 1');
    if(!rows[0])return;
    // Do not hammer Google every 15 seconds with a known revoked/invalid token.
    // A successful OAuth reconnect clears this marker.
    if(String(rows[0].last_error||'').startsWith('AUTH_REQUIRED:'))return;
    const previousSyncAt=rows[0].last_synced_at?new Date(rows[0].last_synced_at).getTime():null;
    const refreshToken=decryptClassroomToken(rows[0].refresh_token_enc);
    const tokenRes=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:process.env.GOOGLE_CLIENT_ID,client_secret:process.env.GOOGLE_CLIENT_SECRET,refresh_token:refreshToken,grant_type:'refresh_token'})});
    const tokens=await tokenRes.json().catch(()=>({}));
    if(!tokenRes.ok||!tokens.access_token){
      const googleCode=String(tokens?.error||'unknown_error');
      const googleMessage=String(tokens?.error_description||'Google did not return an access token').slice(0,350);
      if(googleCode==='invalid_grant'){
        const reason='AUTH_REQUIRED: Google Classroom authorization expired or was revoked. Reconnect Google Classroom from the Super Admin settings.';
        await q('UPDATE b4_classroom_connection SET last_error=? WHERE id=1',[reason]);
        console.error('Google Classroom authorization required:',googleMessage);
        return;
      }
      throw new Error('Google token refresh failed ('+googleCode+'): '+googleMessage);
    }
    let pageToken=null,imported=0;
    // Keep a complete snapshot so announcements deleted in Google Classroom
    // can also be removed from the local mirror after every successful scan.
    const seenAnnouncementIds=new Set();
    // Load course roster profiles in bulk once per sync. This is faster than
    // making up to three sequential profile requests for every announcement.
    const classroomCreatorCache=new Map();
    const rosterProfiles=new Map();
    async function loadRoster(role,collection){
      try{
        const rosterUrl=new URL('https://classroom.googleapis.com/v1/courses/'+encodeURIComponent(rows[0].course_id)+'/'+role);
        rosterUrl.searchParams.set('pageSize','100');
        rosterUrl.searchParams.set('fields',collection+'(userId,profile(name(fullName),photoUrl,emailAddress)),nextPageToken');
        const rosterResponse=await fetch(rosterUrl,{headers:{Authorization:'Bearer '+tokens.access_token}});
        const rosterData=await rosterResponse.json();
        if(!rosterResponse.ok)throw new Error(rosterData.error?.message||'Roster request failed');
        for(const member of rosterData[collection]||[]){
          if(member.userId&&member.profile)rosterProfiles.set(String(member.userId),member.profile);
        }
      }catch(error){
        console.warn('Classroom bulk roster lookup failed',{role,message:error.message});
      }
    }
    await Promise.all([loadRoster('students','students'),loadRoster('teachers','teachers')]);
    async function getClassroomCreator(userId){
      const id=String(userId||'');if(!id)return {name:'Google Classroom',photoUrl:null,email:null};
      if(classroomCreatorCache.has(id))return classroomCreatorCache.get(id);
      const cached=classroomCreatorCacheGlobal.get(id);
      if(cached&&cached.expiresAt>Date.now()){
        classroomCreatorCache.set(id,cached.value);
        return cached.value;
      }
      let profile=rosterProfiles.get(id)||null;
      if(!profile?.photoUrl||!profile?.name?.fullName){
        try{
          const profileUrl='https://classroom.googleapis.com/v1/userProfiles/'+encodeURIComponent(id)+'?fields=id,name(fullName),photoUrl,emailAddress';
          const profileResponse=await fetch(profileUrl,{headers:{Authorization:'Bearer '+tokens.access_token}});
          const profileData=await profileResponse.json();
          if(profileResponse.ok){
            profile={...(profile||{}),...profileData};
          }else{
            console.warn('Classroom userProfiles.get failed',{userId:id,status:profileResponse.status,message:profileData?.error?.message||'Profile not returned'});
          }
        }catch(error){
          console.warn('Classroom userProfiles.get error',{userId:id,message:error.message});
        }
      }
      const photoUrl=String(profile?.photoUrl||'').trim();
      const email=String(profile?.emailAddress||'').trim().toLowerCase();
      const result={
        name:String(profile?.name?.fullName||email||'Google Classroom').slice(0,255),
        email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:null,
        photoUrl:photoUrl.toLowerCase().startsWith('https://')?photoUrl.slice(0,1000):null
      };
      if(!result.photoUrl)console.warn('Classroom creator has no photoUrl; Google did not return a visible profile photo',{userId:id,hasProfile:!!profile});
      classroomCreatorCache.set(id,result);
      // Cache both successful and unavailable lookups so a large old class
      // history is not re-requested on every 15-second sync cycle.
      classroomCreatorCacheGlobal.set(id,{value:result,expiresAt:Date.now()+(result.photoUrl?6*60*60:60)*1000});
      return result;
    }
    // Reuse the sync-level pageToken and seenAnnouncementIds declarations.
    // Fetch every page for reliable deletion detection, but fully process only
    // the ten newest announcements to avoid expensive historical profile/file work.
    const allClassroomItems=[];
    do{
      const url=new URL('https://classroom.googleapis.com/v1/courses/'+encodeURIComponent(rows[0].course_id)+'/announcements');
      url.searchParams.set('pageSize','100');url.searchParams.set('orderBy','updateTime desc');
      url.searchParams.set('fields','announcements(id,text,creationTime,updateTime,creatorUserId,materials),nextPageToken');
      if(pageToken)url.searchParams.set('pageToken',pageToken);
      const response=await fetch(url,{headers:{Authorization:'Bearer '+tokens.access_token}});
      const data=await response.json();if(!response.ok)throw new Error(data.error?.message||'Google Classroom announcements request failed');
      for(const item of data.announcements||[]){if(!item.id)continue;seenAnnouncementIds.add(String(item.id));allClassroomItems.push(item);}
      pageToken=data.nextPageToken||null;
    }while(pageToken);
    const classroomItems=allClassroomItems.sort((a,b)=>new Date(b.creationTime||0).getTime()-new Date(a.creationTime||0).getTime()).slice(0,10);
    for(const item of classroomItems){
      if(!item.id)continue;
        const classroomText=String(item.text||'').replace(/\r\n?/g,'\n').trim();
        const classroomLines=classroomText.split('\n');
        const firstContentLine=classroomLines.findIndex(line=>line.trim());
        const remainingText=firstContentLine>=0?classroomLines.slice(firstContentLine+1).join('\n').trim():'';
        // Classroom announcements have one text field, not separate title/body fields.
        // Use the first line as the title and the remaining lines as the description.
        // For one-line announcements, keep all text in the description to avoid duplication.
        const title=remainingText
          ? classroomLines[firstContentLine].trim().slice(0,220)||'إعلان من Google Classroom'
          : 'إعلان من Google Classroom';
        const body=remainingText||classroomText;
        const created=item.creationTime?new Date(item.creationTime):new Date();
        if(Number.isNaN(created.getTime()))continue;
        const safeBody=body.slice(0,60000);
        const creator=await getClassroomCreator(item.creatorUserId);
        const [previousCreatorPhoto]=await q('SELECT id,title,body,updated_at,creator_photo_source_hash FROM b4_classroom_announcements WHERE google_announcement_id=? LIMIT 1',[String(item.id)]);
        const previous=previousCreatorPhoto[0]||null;
        const previousPhotoHash=previous?.creator_photo_source_hash||null;
        const incomingUpdateTime=item.updateTime?new Date(item.updateTime).getTime():null;
        const previousUpdateTime=previous?.updated_at?new Date(previous.updated_at).getTime():null;
        const announcementChanged=!previous||String(previous.title||'')!==title||String(previous.body||'')!==safeBody||(incomingUpdateTime!==null&&Number.isFinite(previousUpdateTime)&&Math.abs(previousUpdateTime-incomingUpdateTime)>1000);
        await q(`INSERT INTO b4_classroom_announcements(google_announcement_id,title,body,created_at,updated_at,created_by_email,course_id,source_url,creator_name,creator_google_email,creator_photo_url,creator_photo_source_hash)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
          ON DUPLICATE KEY UPDATE title=VALUES(title),body=VALUES(body),updated_at=VALUES(updated_at),source_url=VALUES(source_url),creator_name=VALUES(creator_name),creator_google_email=COALESCE(VALUES(creator_google_email),creator_google_email),creator_photo_url=COALESCE(VALUES(creator_photo_url),creator_photo_url),creator_photo_source_hash=COALESCE(VALUES(creator_photo_source_hash),creator_photo_source_hash)`,
          [String(item.id),title,safeBody,created,item.updateTime?new Date(item.updateTime):null,item.creatorUserId?String(item.creatorUserId):null,String(rows[0].course_id),'https://classroom.google.com/c/'+encodeURIComponent(rows[0].course_id),creator.name,creator.email,creator.photoUrl,creator.photoUrl?crypto.createHash('sha256').update(creator.photoUrl).digest('hex'):null]);
        const [savedAnnouncement]=await q('SELECT id FROM b4_classroom_announcements WHERE google_announcement_id=? LIMIT 1',[String(item.id)]);
        const announcementId=Number(savedAnnouncement[0]?.id||0);
        if(announcementChanged)pushGlobalEvent('data-changed',{path:'/api/bootstrap',method:'CLASSROOM_ANNOUNCEMENT_SYNC',announcementId});
        // Classroom photoUrl is often protected; fetch it server-side with the OAuth token
        // and cache a small WebP avatar so every signed-in student can display it reliably.
        if(announcementId && creator.photoUrl){
          const photoHash=crypto.createHash('sha256').update(creator.photoUrl).digest('hex');
          const [cachedPhoto]=await q("SELECT 1 FROM profile_images WHERE entity_type='classroom' AND entity_id=? LIMIT 1",[announcementId]);
          if(!cachedPhoto.length || previousPhotoHash!==photoHash){
            try{
              const photoUrlObject=new URL(creator.photoUrl);
              if(photoUrlObject.protocol!=='https:' || !/(^|\.)googleusercontent\.com$/i.test(photoUrlObject.hostname))throw new Error('Unexpected Google profile photo host');
              let photoResponse=await fetch(creator.photoUrl,{headers:{Authorization:'Bearer '+tokens.access_token}});
              if(!photoResponse.ok)photoResponse=await fetch(creator.photoUrl);
              const photoType=String(photoResponse.headers.get('content-type')||'').toLowerCase();
              if(photoResponse.ok && photoType.startsWith('image/')){
                const photoBuffer=Buffer.from(await photoResponse.arrayBuffer());
                if(photoBuffer.length>0 && photoBuffer.length<=5*1024*1024){
                  const avatar=await sharp(photoBuffer).rotate().resize(160,160,{fit:'cover'}).webp({quality:78,effort:4}).toBuffer();
                  await q("INSERT INTO profile_images(entity_type,entity_id,mime_type,data) VALUES('classroom',?,'image/webp',?) ON DUPLICATE KEY UPDATE mime_type=VALUES(mime_type),data=VALUES(data)",[announcementId,avatar]);
                  console.log('Classroom creator photo cached',{announcementId,bytes:avatar.length});
                }else console.warn('Classroom creator photo has invalid size',{announcementId,bytes:photoBuffer.length});
              }else console.warn('Classroom creator photo download failed',{announcementId,status:photoResponse.status,contentType:photoType});
            }catch(photoError){console.warn('Classroom creator photo cache failed',{announcementId,message:photoError.message});}
          }
        }
        const keepKeys=[];
        if(announcementChanged){
        for(const material of item.materials||[]){
          const drive=material?.driveFile?.driveFile;
          if(drive?.id){
            const key='drive:'+String(drive.id);
            try{await saveClassroomDriveAttachment(tokens.access_token,announcementId,drive);keepKeys.push(key);}
            catch(error){console.warn('Classroom Drive attachment not copied:',drive.title||drive.id,error.message);const href=String(drive.alternateLink||'');if(/^https:\/\//i.test(href)){const fallbackKey='link:'+crypto.createHash('sha256').update(String(item.id)+'|'+href).digest('hex');const label=String(drive.title||'Google Drive file').slice(0,250);await q('INSERT INTO b4_classroom_attachments(announcement_id,attachment_key,title,original_name,mime_type,size_bytes,data,external_url) VALUES(?,?,?,?,?,0,NULL,?) ON DUPLICATE KEY UPDATE announcement_id=VALUES(announcement_id),title=VALUES(title),external_url=VALUES(external_url)',[announcementId,fallbackKey,label,label,'text/uri-list',href]);keepKeys.push(fallbackKey);}}
          }else{
            const href=String(material?.link?.url||material?.youtubeVideo?.alternateLink||'');
            if(/^https:\/\//i.test(href)){const key='link:'+crypto.createHash('sha256').update(String(item.id)+'|'+href).digest('hex');const label=String(material?.link?.title||material?.youtubeVideo?.title||href).slice(0,250);await q('INSERT INTO b4_classroom_attachments(announcement_id,attachment_key,title,original_name,mime_type,size_bytes,data,external_url) VALUES(?,?,?,?,?,0,NULL,?) ON DUPLICATE KEY UPDATE announcement_id=VALUES(announcement_id),title=VALUES(title),external_url=VALUES(external_url)',[announcementId,key,label,label,'text/uri-list',href]);keepKeys.push(key);}
          }
        }
        if(announcementChanged){
          if(keepKeys.length){const marks=keepKeys.map(()=>'?').join(',');await q('DELETE FROM b4_classroom_attachments WHERE announcement_id=? AND attachment_key NOT IN ('+marks+')',[announcementId,...keepKeys]);}else await q('DELETE FROM b4_classroom_attachments WHERE announcement_id=?',[announcementId]);
        }
        }
        imported++;
        // Only notify about announcements discovered since the previous successful sync.
        // The initial import stays silent to avoid flooding the class with old posts.
        if(!previous && Number.isFinite(previousSyncAt) && created.getTime()>previousSyncAt){
          await notifyClassExcept(0,{
            type:'announcement',
            title:title==='إعلان من Google Classroom'?'إعلان جديد من Google Classroom':title,
            body:safeBody,
            url:'/?view=announcements'
          });
        }
        if(previousPhotoHash!==(creator.photoUrl?crypto.createHash('sha256').update(creator.photoUrl).digest('hex'):null)){
          pushGlobalEvent('data-changed',{path:'/api/bootstrap',method:'CLASSROOM_CREATOR_PHOTO_SYNC',announcementId});
        }
    }
    // Only reconcile deletions after every Classroom page was fetched
    // successfully; an API error must never wipe the local announcements.
    const [storedAnnouncements]=await q('SELECT id,google_announcement_id FROM b4_classroom_announcements WHERE course_id=?',[String(rows[0].course_id)]);
    let removedAnnouncements=0;
    for(const stored of storedAnnouncements){
      if(!seenAnnouncementIds.has(String(stored.google_announcement_id))){
        await q('DELETE FROM b4_classroom_announcements WHERE id=?',[stored.id]);
        removedAnnouncements++;
      }
    }
    const [retainedClassroomRows]=await q('SELECT id FROM b4_classroom_announcements WHERE course_id=? ORDER BY created_at DESC,id DESC LIMIT 10',[String(rows[0].course_id)]);
    const retainedClassroomIds=retainedClassroomRows.map(row=>Number(row.id));
    let prunedAnnouncements=0;
    if(retainedClassroomIds.length){
      const keepMarks=retainedClassroomIds.map(()=>'?').join(',');
      const [rowsToPrune]=await q('SELECT id FROM b4_classroom_announcements WHERE course_id=? AND id NOT IN ('+keepMarks+')',[String(rows[0].course_id),...retainedClassroomIds]);
      const pruneIds=rowsToPrune.map(row=>Number(row.id));
      if(pruneIds.length){
        const pruneMarks=pruneIds.map(()=>'?').join(',');
        const [pruned]=await q('DELETE FROM b4_classroom_announcements WHERE course_id=? AND id IN ('+pruneMarks+')',[String(rows[0].course_id),...pruneIds]);
        prunedAnnouncements=Number(pruned?.affectedRows||0);
        await q("DELETE FROM profile_images WHERE entity_type='classroom' AND entity_id IN ("+pruneMarks+")",pruneIds);
      }
    }else{
      const [rowsToPrune]=await q('SELECT id FROM b4_classroom_announcements WHERE course_id=?',[String(rows[0].course_id)]);
      const pruneIds=rowsToPrune.map(row=>Number(row.id));
      if(pruneIds.length){
        const pruneMarks=pruneIds.map(()=>'?').join(',');
        const [pruned]=await q('DELETE FROM b4_classroom_announcements WHERE course_id=? AND id IN ('+pruneMarks+')',[String(rows[0].course_id),...pruneIds]);
        prunedAnnouncements=Number(pruned?.affectedRows||0);
        await q("DELETE FROM profile_images WHERE entity_type='classroom' AND entity_id IN ("+pruneMarks+")",pruneIds);
      }
    }
    if(prunedAnnouncements){
      pushGlobalEvent('data-changed',{path:'/api/bootstrap',method:'CLASSROOM_ANNOUNCEMENTS_PRUNED',count:prunedAnnouncements});
      console.log('Google Classroom old announcements pruned',{courseId:rows[0].course_id,count:prunedAnnouncements});
    }
    if(removedAnnouncements){
      pushGlobalEvent('data-changed',{path:'/api/bootstrap',method:'CLASSROOM_ANNOUNCEMENTS_DELETED',count:removedAnnouncements});
      console.log('Google Classroom deleted announcements removed',{courseId:rows[0].course_id,count:removedAnnouncements});
    }
    await q('UPDATE b4_classroom_connection SET last_synced_at=NOW(),last_error=NULL WHERE id=1');
    pushGlobalEvent('data-changed',{path:'/api/bootstrap',method:'CLASSROOM_SYNC'});
    console.log('Google Classroom sync completed',{courseId:rows[0].course_id,items:imported});
  }catch(e){
    console.error('Google Classroom sync failed:',e.message);
    try{await q('UPDATE b4_classroom_connection SET last_error=? WHERE id=1',[String(e.message||'Sync failed').slice(0,500)]);}catch{}
  }finally{
    if(hasLock){try{await q("SELECT RELEASE_LOCK('b4_google_classroom_sync')");}catch{}}
    classroomSyncRunning=false;
  }
}

// Serve shared assets from the repository root before the SPA fallback.
// The manifest references /assets/logo.svg, so this route must be public.
const assetsPath = path.resolve(__dirname, '../../assets');
app.use('/assets', express.static(assetsPath, { extensions: ['svg','png','jpg','jpeg','webp'] }));

// Serve frontend assets explicitly before the SPA fallback.
// This supports both the normal root paths (/app.js, /style.css) and the
// older /frontend/* paths that may still exist in a local browser cache.
const frontendPath = path.resolve(__dirname, '../../frontend');
app.use('/frontend', express.static(frontendPath, { extensions: ['html'] }));
app.use(express.static(frontendPath, { extensions: ['html'] }));

app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

ensurePermissionSchema().then(()=>migratePushDefaultOff()).then(()=>app.listen(PORT,()=>{console.log('B4 backend + frontend listening on '+PORT);checkSchoolEndPushSchedule();setInterval(checkSchoolEndPushSchedule,30000);syncGoogleClassroomAnnouncements();setInterval(syncGoogleClassroomAnnouncements,15*1000);})).catch(e=>{console.error('Startup schema/migration failed:',e);process.exit(1)});