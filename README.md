# Gemelo digital CEDI MIA

Página del gemelo digital del CEDI Machala (FF024), protegida con contraseña.

- `private/`: la página y sus datos. Solo se entregan después de iniciar sesión.
- `api/`: inicio de sesión y entrega protegida de archivos.

Variables necesarias en Vercel (no se guardan en el repositorio):
- `GEMELO_PASSWORD`: contraseña de acceso.
- `GEMELO_SESSION_SECRET`: texto aleatorio de al menos 16 caracteres.
