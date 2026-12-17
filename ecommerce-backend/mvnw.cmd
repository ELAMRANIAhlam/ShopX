@echo off
setlocal
set "BASE_DIR=%~dp0."
set "WRAPPER_JAR=%BASE_DIR%\.mvn\wrapper\maven-wrapper.jar"
if not exist "%WRAPPER_JAR%" (
  echo Maven Wrapper JAR is missing: %WRAPPER_JAR%
  exit /b 1
)
if not exist "%BASE_DIR%\.maven-home" mkdir "%BASE_DIR%\.maven-home"
java -Duser.home="%BASE_DIR%\.maven-home" -Dmaven.multiModuleProjectDirectory="%BASE_DIR%" -classpath "%WRAPPER_JAR%" org.apache.maven.wrapper.MavenWrapperMain %*
endlocal
