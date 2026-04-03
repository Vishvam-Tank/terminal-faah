import * as vscode from 'vscode';
import * as child_process from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

export function activate(context: vscode.ExtensionContext) {
    console.log('Error Sound extension is now active!');

    // The event is fired when a terminal shell command ends
    const disposable = vscode.window.onDidEndTerminalShellExecution((event) => {
        // Checking if we have an exit code and if it's non-zero (indicating failure)
        if (event.exitCode !== undefined && event.exitCode !== 0) {
            playSound(context);
        }
    });

    context.subscriptions.push(disposable);
}

function playSound(context: vscode.ExtensionContext) {
    const mp3Path = path.join(context.extensionPath, 'media', 'error.mp3');
    
    if (!fs.existsSync(mp3Path)) {
        vscode.window.showErrorMessage(`Audio file not found: ${mp3Path}`);
        return;
    }

    // Attempt to use mpg123 to play the audio
    // Background: mpg123 is a fast, free and portable MPEG audio player for Unix.
    child_process.exec(`mpg123 "${mp3Path}"`, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error playing sound with mpg123: ${error.message}`);
            // Fallback attempt: paplay (PulseAudio) often ships by default on Linux
            // Notice: it may struggle with mp3 if gstreamer plugins aren't present.
            child_process.exec(`paplay "${mp3Path}"`, (err2) => {
                 if(err2) {
                     console.error(`Fallback failed: ${err2.message}`);
                     vscode.window.showWarningMessage("Failed to play error sound. Do you have 'mpg123' installed? (Run: sudo apt install mpg123 in your terminal)");
                 }
            });
        }
    });
}

export function deactivate() {}
