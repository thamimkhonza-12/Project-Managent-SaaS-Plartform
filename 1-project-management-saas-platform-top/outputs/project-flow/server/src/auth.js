import jwt from 'jsonwebtoken';
import { query } from './db.js';
const isProd = process.env.NODE_ENV === 'production';
export const cookieOptions = { httpOnly: true, secure: process.env.COOKIE_SECURE === 'true' || isProd, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 };
export function signSession(userId) { return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { expiresIn: '7d' }); }
export async function requireAuth(req,res,next) {
  try {
    const token=req.cookies?.orbit_session;
    if(!token) return res.status(401).json({error:'Please sign in.'});
    const decoded=jwt.verify(token,process.env.JWT_SECRET);
    const {rows}=await query('SELECT id,name,email FROM users WHERE id=$1',[decoded.sub]);
    if(!rows[0]) return res.status(401).json({error:'Session expired.'});
    req.user=rows[0]; next();
  } catch { res.status(401).json({error:'Session expired.'}); }
}
export async function workspaceContext(req,res,next) {
  try {
    const {rows}=await query('SELECT w.id AS workspace_id,w.name AS workspace_name,m.role FROM memberships m JOIN workspaces w ON w.id=m.workspace_id WHERE m.user_id=$1 ORDER BY m.created_at DESC LIMIT 1',[req.user.id]);
    if(!rows[0]) return res.status(403).json({error:'No workspace membership.'});
    req.workspace=rows[0]; next();
  } catch(error) { next(error); }
}
export const allowRoles=(...roles)=>(req,res,next)=>roles.includes(req.workspace.role)?next():res.status(403).json({error:'Your workspace role cannot perform this action.'});