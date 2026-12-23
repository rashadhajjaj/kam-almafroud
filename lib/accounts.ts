import {supabase} from './supabase';

export type AccountType = 'buyer'|'supplier';

export type AccountProfile = {
  id:string;
  account_type:AccountType;
  full_name:string;
  phone:string;
};

export const accountPath = (role:AccountType) =>
  role==='supplier'?'/dashboard':'/user/account';

export const loginPath = (role:AccountType) =>
  role==='supplier'?'/login':'/user/login';

export async function getAccount(id:string):Promise<AccountProfile>{
  const {data,error}=await supabase()
    .from('account_profiles')
    .select('id,account_type,full_name,phone')
    .eq('id',id)
    .single();

  if(error||!data)
    throw new Error('تعذر التحقق من نوع الحساب. حاول مرة أخرى.');

  if(data.account_type!=='buyer'&&data.account_type!=='supplier')
    throw new Error('نوع الحساب غير صالح.');

  return data as AccountProfile;
}
