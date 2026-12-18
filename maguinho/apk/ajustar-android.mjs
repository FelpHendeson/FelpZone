// Ajusta o projeto Android gerado pelo Capacitor: tela deitada, tela cheia imersiva e ícone do jogo.
import fs from 'fs';
const man = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(man, 'utf8');
if (!m.includes('screenOrientation')) m = m.replace('android:name=".MainActivity"', 'android:name=".MainActivity"\n            android:screenOrientation="sensorLandscape"');
fs.writeFileSync(man, m);
const act = 'android/app/src/main/java/com/felphendeson/maguinho/MainActivity.java';
fs.writeFileSync(act, `package com.felphendeson.maguinho;

import android.content.Context;
import android.hardware.input.InputManager;
import android.os.Bundle;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

// Jogo em tela cheia: esconde barra de status e de navegação (voltam com um deslize) e não deixa a tela apagar.
// Controle (joystick/Bluetooth): o WebView do Android não entrega o controle ao jogo, então a própria activity lê
// botões e analógicos e manda para o jogo (window.__np) no formato "standard" do Gamepad API.
public class MainActivity extends BridgeActivity implements InputManager.InputDeviceListener {
    private final boolean[] bt = new boolean[17];
    private final float[] ax = new float[4];
    private float lt, rt, hx, hy;
    private String nome = "";
    private int padId = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        imersivo();
        InputManager im = (InputManager) getSystemService(Context.INPUT_SERVICE);
        if (im != null) im.registerInputDeviceListener(this, null);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) imersivo();
    }

    private static boolean ehPad(int src) {
        return (src & InputDevice.SOURCE_GAMEPAD) == InputDevice.SOURCE_GAMEPAD || (src & InputDevice.SOURCE_JOYSTICK) == InputDevice.SOURCE_JOYSTICK;
    }

    private static int botao(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_BUTTON_A: case KeyEvent.KEYCODE_DPAD_CENTER: return 0;
            case KeyEvent.KEYCODE_BUTTON_B: case KeyEvent.KEYCODE_BACK: return 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 2;
            case KeyEvent.KEYCODE_BUTTON_Y: return 3;
            case KeyEvent.KEYCODE_BUTTON_L1: return 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 5;
            case KeyEvent.KEYCODE_BUTTON_L2: return 6;
            case KeyEvent.KEYCODE_BUTTON_R2: return 7;
            case KeyEvent.KEYCODE_BUTTON_SELECT: return 8;
            case KeyEvent.KEYCODE_BUTTON_START: case KeyEvent.KEYCODE_MENU: return 9;
            case KeyEvent.KEYCODE_BUTTON_THUMBL: return 10;
            case KeyEvent.KEYCODE_BUTTON_THUMBR: return 11;
            case KeyEvent.KEYCODE_DPAD_UP: return 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 15;
            case KeyEvent.KEYCODE_BUTTON_MODE: return 16;
        }
        return -1;
    }

    private void marca(InputDevice d) {
        if (d != null) { padId = d.getId(); nome = d.getName() == null ? "Controle" : d.getName(); }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (ehPad(e.getSource())) {
            int b = botao(e.getKeyCode());
            if (b >= 0) {
                if (e.getAction() == KeyEvent.ACTION_DOWN || e.getAction() == KeyEvent.ACTION_UP) {
                    boolean v = e.getAction() == KeyEvent.ACTION_DOWN;
                    if (bt[b] != v || e.getRepeatCount() == 0) { bt[b] = v; marca(e.getDevice()); envia(); }
                }
                return true;
            }
            if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent e) {
        if (ehPad(e.getSource()) && e.getAction() == MotionEvent.ACTION_MOVE) {
            float[] n = { e.getAxisValue(MotionEvent.AXIS_X), e.getAxisValue(MotionEvent.AXIS_Y), e.getAxisValue(MotionEvent.AXIS_Z), e.getAxisValue(MotionEvent.AXIS_RZ) };
            float nl = Math.max(e.getAxisValue(MotionEvent.AXIS_LTRIGGER), e.getAxisValue(MotionEvent.AXIS_BRAKE));
            float nr = Math.max(e.getAxisValue(MotionEvent.AXIS_RTRIGGER), e.getAxisValue(MotionEvent.AXIS_GAS));
            float nhx = e.getAxisValue(MotionEvent.AXIS_HAT_X), nhy = e.getAxisValue(MotionEvent.AXIS_HAT_Y);
            boolean mudou = Math.abs(nl - lt) > .02f || Math.abs(nr - rt) > .02f || nhx != hx || nhy != hy;
            for (int i = 0; i < 4; i++) if (Math.abs(n[i] - ax[i]) > .02f) mudou = true;
            if (mudou) {
                System.arraycopy(n, 0, ax, 0, 4); lt = nl; rt = nr; hx = nhx; hy = nhy;
                marca(e.getDevice()); envia();
            }
            return true;
        }
        return super.dispatchGenericMotionEvent(e);
    }

    private void envia() {
        WebView w = getBridge() == null ? null : getBridge().getWebView();
        if (w == null) return;
        StringBuilder s = new StringBuilder("window.__np&&window.__np({\\"id\\":");
        s.append(org.json.JSONObject.quote(nome)).append(",\\"b\\":[");
        for (int i = 0; i < 17; i++) {
            float v = bt[i] ? 1 : 0;
            if (i == 6) v = Math.max(v, lt);
            if (i == 7) v = Math.max(v, rt);
            if (i == 12 && hy < -.5f) v = 1;
            if (i == 13 && hy > .5f) v = 1;
            if (i == 14 && hx < -.5f) v = 1;
            if (i == 15 && hx > .5f) v = 1;
            if (i > 0) s.append(',');
            s.append(v);
        }
        s.append("],\\"a\\":[").append(ax[0]).append(',').append(ax[1]).append(',').append(ax[2]).append(',').append(ax[3]).append("]})");
        w.evaluateJavascript(s.toString(), null);
    }

    @Override public void onInputDeviceAdded(int id) {}
    @Override public void onInputDeviceChanged(int id) {}
    @Override public void onInputDeviceRemoved(int id) {
        if (id != padId) return;
        padId = -1;
        java.util.Arrays.fill(bt, false); java.util.Arrays.fill(ax, 0); lt = rt = hx = hy = 0;
        WebView w = getBridge() == null ? null : getBridge().getWebView();
        if (w != null) w.evaluateJavascript("window.__np&&window.__np(null)", null);
    }

    private void imersivo() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
`);
// número da versão vem do GitHub Actions (cada build ganha um número maior, então o Android aceita atualizar por cima)
const gr = 'android/app/build.gradle', vc = parseInt(process.env.VERSION_CODE || '1', 10);
fs.writeFileSync(gr, fs.readFileSync(gr, 'utf8').replace(/versionCode \d+/, 'versionCode ' + vc).replace(/versionName "[^"]*"/, 'versionName "1.' + vc + '"'));
console.log('android ajustado: paisagem, tela cheia e controle');
