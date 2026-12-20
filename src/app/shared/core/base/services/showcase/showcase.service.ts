import { HTTP_ADAPTER, LOCAL_ADAPTER } from '../../adapter-loaders';
import { AdapterProxyService } from '../platform/adapter-proxy.service';
import { Injectable, inject } from '@angular/core';
import { defer, from, map } from 'rxjs';
import type { SmartListLoadPage } from '@fssrepository/myscoutee-components';
import type { SampleCardDto } from '../../../contracts/showcase/showcase.interface';
import { BaseRouteModeService } from '../platform/base-route-mode.service';
@Injectable({ providedIn: 'root' })
export class ShowcaseService extends BaseRouteModeService {
  private readonly transportAdapters = inject(AdapterProxyService);

  private readonly local = this.transportAdapters.reference(LOCAL_ADAPTER.SHOWCASE);
  private readonly http = this.transportAdapters.reference(HTTP_ADAPTER.SHOWCASE);
  readonly loadPage: SmartListLoadPage<SampleCardDto> = query => defer(() => {
    const identity = this.sessionService.identity();
    const day = !query.view || query.view === 'day';
    // The day list requests 20 cards first, then 10 per page.
    const start = Number(query.cursor ?? 0);
    const page = day ? start / query.pageSize : query.page;
    return from(this.resolveRouteService('/showcase/cards', this.local, this.http).queryPage(page, query.pageSize)).pipe(map(result => {
      if (identity !== this.sessionService.identity()) throw new Error('Session changed while loading cards.');
      if (!day) return result;
      const end = start + result.items.length;
      return { ...result, nextCursor: result.items.length && end < result.total ? String(end) : null };
    }));
  });
}
