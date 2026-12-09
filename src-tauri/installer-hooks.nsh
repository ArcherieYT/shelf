; Keep repeated test installs deterministic. Remove shortcuts made by older
; Shelf installers before Tauri creates the current shortcut.
!macro NSIS_HOOK_PREINSTALL
  Delete /REBOOTOK "$APPDATA\Microsoft\Windows\Start Menu\Programs\Shelf.lnk"
  Delete /REBOOTOK "$APPDATA\Microsoft\Windows\Start Menu\Programs\Shelf\Shelf.lnk"
  RMDir "$APPDATA\Microsoft\Windows\Start Menu\Programs\Shelf"
!macroend
