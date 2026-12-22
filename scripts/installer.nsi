; FORGE Windows installer (NSIS).
; Build from the scripts folder after "npm run build" and "npm run package:win":
;   makensis /DPRODUCT_VERSION=0.2.0 installer.nsi
; Output: scripts/FORGE-Setup-win64.exe
;
; Per-user install into %LOCALAPPDATA%\Programs\FORGE, so no admin rights are needed.

Unicode True
!include "MUI2.nsh"

!ifndef PRODUCT_VERSION
  !define PRODUCT_VERSION "0.2.0"
!endif

Name "FORGE ${PRODUCT_VERSION} Beta"
OutFile "FORGE-Setup-win64.exe"
InstallDir "$LOCALAPPDATA\Programs\FORGE"
InstallDirRegKey HKCU "Software\FORGE" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!define MUI_ICON "..\build\icon.ico"
!define MUI_UNICON "..\build\icon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\FORGE.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Start FORGE"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install FORGE" SecMain
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File /r "..\release\FORGE-win32-x64\*.*"
  WriteUninstaller "$INSTDIR\Uninstall FORGE.exe"

  CreateDirectory "$SMPROGRAMS\FORGE"
  CreateShortcut "$SMPROGRAMS\FORGE\FORGE.lnk" "$INSTDIR\FORGE.exe"
  CreateShortcut "$SMPROGRAMS\FORGE\Uninstall FORGE.lnk" "$INSTDIR\Uninstall FORGE.exe"
  CreateShortcut "$DESKTOP\FORGE.lnk" "$INSTDIR\FORGE.exe"

  WriteRegStr HKCU "Software\FORGE" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "DisplayName" "FORGE ${PRODUCT_VERSION} Beta"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "DisplayVersion" "${PRODUCT_VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "Publisher" "FORGE"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "DisplayIcon" "$INSTDIR\FORGE.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "UninstallString" '"$INSTDIR\Uninstall FORGE.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE" "QuietUninstallString" '"$INSTDIR\Uninstall FORGE.exe" /S'
SectionEnd

Section "Uninstall"
  SetShellVarContext current
  Delete "$DESKTOP\FORGE.lnk"
  RMDir /r "$SMPROGRAMS\FORGE"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\FORGE"
  DeleteRegKey HKCU "Software\FORGE"
  RMDir /r "$INSTDIR"
SectionEnd
