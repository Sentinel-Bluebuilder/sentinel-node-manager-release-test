// REHEARSAL ONLY: signs with the throwaway certificate of this run (made by the workflow, valid for days, trusted by no
// computer). No timestamp, so two builds stay equal. Without TS_PFX nothing is signed.
const { execFileSync } = require('node:child_process');
exports.default = async ({ path }) => {
  if (!process.env.TS_PFX) return;
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', '$c = New-Object System.Security.Cryptography.X509Certificates.X509Certificate2($env:TS_PFX, "test"); $s = Set-AuthenticodeSignature -LiteralPath $env:TS_FILE -Certificate $c -HashAlgorithm SHA256; if (-not $s.SignerCertificate) { throw $s.StatusMessage }'],
    { env: { ...process.env, PSModulePath: '', TS_FILE: path }, stdio: 'inherit' });
};
