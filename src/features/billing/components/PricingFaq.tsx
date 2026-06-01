import { Card, CardContent } from '@/components/ui/card';
import { FAQ_ITEMS } from '../config';

export function PricingFaq() {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">Frequently asked questions</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FAQ_ITEMS.map((faq) => (
          <Card key={faq.q} className="bg-muted/30">
            <CardContent className="pt-6">
              <p className="text-sm font-medium">{faq.q}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
