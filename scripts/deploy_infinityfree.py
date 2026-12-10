#!/usr/bin/env python3
"""
Automated FTP deploy script for InfinityFree / ByetHost (wining.free.je).
Uploads dist/ directory directly to the remote htdocs/ folder over FTP.
"""

import os
import sys
import ftplib
import time

FTP_HOST = "ftpupload.net"
FTP_PORT = 21

def upload_file(ftp, local_path, remote_path, retries=3):
    file_size = os.path.getsize(local_path)
    size_str = f"{file_size / 1024:.1f} KB" if file_size < 1024 * 1024 else f"{file_size / (1024 * 1024):.2f} MB"
    print(f"  -> Uploading {remote_path} ({size_str})...", end=" ", flush=True)

    for attempt in range(1, retries + 1):
        try:
            with open(local_path, "rb") as f:
                ftp.storbinary(f"STOR {remote_path}", f, blocksize=32768)
            print("OK")
            return
        except Exception as e:
            if attempt < retries:
                print(f"\n     Retry {attempt}/{retries} due to {e}...", end=" ", flush=True)
                time.sleep(2)
            else:
                print(f"\n     FAILED: {e}")
                raise

def upload_folder(ftp, local_dir, remote_dir):
    try:
        ftp.cwd(remote_dir)
    except ftplib.error_perm:
        try:
            ftp.mkd(remote_dir)
            ftp.cwd(remote_dir)
        except Exception as e:
            print(f"Could not create/enter directory {remote_dir}: {e}")
            return

    # Sort files to put index.html and assets cleanly
    items = sorted(os.listdir(local_dir))
    for item in items:
        local_path = os.path.join(local_dir, item)
        remote_path = item
        if os.path.isdir(local_path):
            print(f"[DIR] Entering {remote_path}/")
            upload_folder(ftp, local_path, remote_path)
            ftp.cwd("..")
        else:
            upload_file(ftp, local_path, remote_path)

def main():
    username = sys.argv[1] if len(sys.argv) > 1 else "if0_42895506"
    password = sys.argv[2] if len(sys.argv) > 2 else "ePLH2rflL7Rft"
    remote_root = sys.argv[3] if len(sys.argv) > 3 else "htdocs"

    local_dist = os.path.abspath("dist")
    if not os.path.isdir(local_dist):
        print(f"Error: {local_dist} does not exist. Run 'npm run build' first.")
        sys.exit(1)

    print(f"Connecting to {FTP_HOST}:{FTP_PORT} as {username}...")
    try:
        ftp = ftplib.FTP()
        ftp.connect(FTP_HOST, FTP_PORT, timeout=30)
        ftp.login(username, password)
        ftp.set_pasv(True)
        print("FTP login successful!")

        dirs = []
        try:
            dirs = ftp.nlst()
            print(f"Remote root folders: {dirs}")
        except Exception:
            pass

        target_dir = remote_root
        if "wining.free.je" in dirs:
            target_dir = "wining.free.je/htdocs"
        elif "htdocs" in dirs:
            target_dir = "htdocs"

        print(f"\nDeploying production build from '{local_dist}' to '/{target_dir}'...")
        upload_folder(ftp, local_dist, target_dir)
        ftp.quit()
        print("\n=======================================================")
        print(" Deployment completed successfully!")
        print(" Site is live at: https://wining.free.je/")
        print("=======================================================")
    except Exception as e:
        print(f"\nFTP Deployment failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

