@echo off
echo ================================
echo    Build et lancement mobile
echo ================================
echo.

:: JAVA_HOME pour Gradle / cap run
set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
set "PATH=%JAVA_HOME%\bin;%PATH%"
set "ANDROID_HOME=C:\Users\nyvoa\Android\Sdk"
set "ANDROID_SDK_ROOT=C:\Users\nyvoa\Android\Sdk"
set "PATH=%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%ANDROID_HOME%\cmdline-tools\latest\bin;%PATH%"

cd mobile

echo [1/3] Build du projet (Docker, mode android)...
docker exec poketrako-mobile npm run build -- --mode android
if %errorlevel% neq 0 (
    echo ERREUR: build a echoue.
    pause
    exit /b 1
)

echo.
echo [2/3] Synchronisation avec Android...
call npx cap sync android
if %errorlevel% neq 0 (
    echo ERREUR: cap sync a echoue.
    pause
    exit /b 1
)

echo.
echo [3/3] Lancement sur l'emulateur...
call npx cap run android
if %errorlevel% neq 0 (
    echo ERREUR: cap run a echoue.
    pause
    exit /b 1
)

echo.
echo ================================
echo    Lancement termine!
echo ================================

cd ..
