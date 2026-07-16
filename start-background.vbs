' Skill Tracker - 后台无窗口启动脚本
' 双击此文件即可在后台启动服务（无黑色窗口弹出）
' 停止请双击 stop.bat

Set WshShell = CreateObject("WScript.Shell")
strCurrentDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
WshShell.CurrentDirectory = strCurrentDir
WshShell.Run "cmd /c start.bat", 0, False
Set WshShell = Nothing
