// js/supabase-client.js

// تعريف المتغيرات الأساسية
const SUPABASE_URL = 'https://bsoztdwiagcdxjcwtabt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb3p0ZHdpYWdjZHhqY3d0YWJ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg2NzI2NTYsImV4cCI6MjA3NDI0ODY1Nn0.fxEfuLLQLzt0ct6hdo9ZwatGr6Mi35X3Sn14HaiQP7s';

// إنشاء نسخة واحدة فقط من العميل
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// جعل هذه النسخة متاحة بشكل عام لكل الملفات الأخرى
window.supabaseClient = supabaseClient;
