package org.scripture.kjvreader;
import android.webkit.*;
public class Reader extends android.app.Activity {
 WebView page;
 public void onCreate(android.os.Bundle state){
  super.onCreate(state);
  page=new WebView(this);
  WebSettings s=page.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowContentAccess(false);
  s.setAllowFileAccess(false);
  s.setBlockNetworkLoads(true);
  page.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
  });
  // Restrict the write-only clipboard operation to our packaged page.
  page.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onJsPrompt(WebView view,String url,String message,
                                       String value,JsPromptResult result){
    if(!"file:///android_asset/index.html".equals(url) ||
       !"scripture.copy".equals(message) || value==null || value.length()>100000){
     result.cancel();
     return true;
    }
    try {
     android.content.ClipboardManager clipboard =
       (android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
     clipboard.setPrimaryClip(android.content.ClipData.newPlainText("KJV",value));
     result.confirm("ok");
    } catch(RuntimeException ex){
     result.cancel();
    }
    return true;
   }
  });
  android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
  frame.addView(page);
  if(android.os.Build.VERSION.SDK_INT>=35){
   frame.setOnApplyWindowInsetsListener((view,insets)->{
    android.graphics.Insets area=insets.getInsets(
      android.view.WindowInsets.Type.systemBars() |
      android.view.WindowInsets.Type.displayCutout() |
      android.view.WindowInsets.Type.ime());
    view.setPadding(area.left,area.top,area.right,area.bottom);
    return android.view.WindowInsets.CONSUMED;
   });
  }
  if(android.os.Build.VERSION.SDK_INT>=33){
   getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
  }
  setContentView(frame);
  page.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){navigateBack();}
 private void navigateBack(){
  page.evaluateJavascript("if(shade.innerHTML || page){back();true}else{false}",
   handled->{if(!"true".equals(handled))moveTaskToBack(true);});
 }
}
