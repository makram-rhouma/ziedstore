/**
 * Crée (ou réinitialise) le compte admin de TEST, directement en base via la CLI Supabase liée.
 *   npm run admin:test
 * Le mot de passe est généré aléatoirement et écrit UNIQUEMENT dans A-FAIRE-PAR-MOI.md (ignoré par git).
 * À supprimer avant l'ouverture : voir A-FAIRE-PAR-MOI.md.
 */
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const EMAIL_ADMIN_TEST = "admin.test@zied-store.test";
const motDePasse = `Zs-${randomBytes(12).toString("base64url")}`;

const sql = `
create extension if not exists pgcrypto;
do $$
declare v uuid;
begin
  select id into v from auth.users where email = '${EMAIL_ADMIN_TEST}';
  if v is null then
    v := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at,
                            raw_app_meta_data, raw_user_meta_data, confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', v, 'authenticated', 'authenticated', '${EMAIL_ADMIN_TEST}',
            crypt('${motDePasse}', gen_salt('bf')), now(), now(), now(),
            '{"provider":"email","providers":["email"]}', '{"full_name":"Admin Test"}', '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v, v::text, 'email', jsonb_build_object('sub', v::text, 'email', '${EMAIL_ADMIN_TEST}', 'email_verified', true), now(), now(), now());
  else
    update auth.users set encrypted_password = crypt('${motDePasse}', gen_salt('bf')), email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = v;
  end if;
  insert into public.profiles (id, full_name, role) values (v, 'Admin Test', 'admin')
    on conflict (id) do update set role = 'admin';
end $$;`;

const dossier = mkdtempSync(join(tmpdir(), "zs-admin-"));
const fichier = join(dossier, "admin.sql");
writeFileSync(fichier, sql);
try {
  const sortie = execFileSync("npx", ["supabase", "db", "query", "--remote", "--yes", "-f", fichier], { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "pipe"] });
  if (/"_tag":"Error"|ERROR/.test(sortie)) throw new Error(sortie.replaceAll(motDePasse, "***").slice(0, 1500));
  writeFileSync(".admin-test.local", `${EMAIL_ADMIN_TEST}\n${motDePasse}\n`); // lu par les tests locaux, ignoré par git
  console.log(`✔ Compte admin de test prêt : ${EMAIL_ADMIN_TEST} (mot de passe dans .admin-test.local)`);
} catch (e) {
  const err = e as { stdout?: string; message: string };
  console.error("✖", (err.stdout || err.message).replaceAll(motDePasse, "***").slice(0, 1500));
  process.exitCode = 1;
} finally {
  rmSync(dossier, { recursive: true, force: true });
}
