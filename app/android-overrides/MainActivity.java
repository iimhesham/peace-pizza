package com.iimhesham.peacepizza;

import com.getcapacitor.BridgeActivity;

/**
 * زر الرجوع في الأندرويد: بيرجع خطوة في تاريخ الصفحة الأول (من لعبة للرئيسية)،
 * ولو مفيش تاريخ ورا، بيقفل التطبيق زي أي تطبيق عادي.
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onBackPressed() {
        if (getBridge() != null && getBridge().getWebView() != null && getBridge().getWebView().canGoBack()) {
            getBridge().getWebView().goBack();
            return;
        }
        super.onBackPressed();
    }
}
