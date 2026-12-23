import { ForbiddenException } from '@nestjs/common';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { Test } from '@nestjs/testing';
import { PartenairePerimeterGuard } from '../common/partenaire-perimeter.guard';
import { BalAdminService } from '../modules/bal-admin/bal-admin.service';
import { ReportService } from '../modules/report/report.service';

describe('PartenairePerimeterGuard', () => {
  const findCodeCommune = jest.fn();
  const getPartenairePerimeters = jest.fn();
  let guard: PartenairePerimeterGuard;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        PartenairePerimeterGuard,
        { provide: ReportService, useValue: { findCodeCommune } },
        { provide: BalAdminService, useValue: { getPartenairePerimeters } },
      ],
    }).compile();
    guard = module.get(PartenairePerimeterGuard);
  });

  it.each([undefined, ['one', 'two']])(
    'rejects a missing or non-string report ID',
    async (idSignalement) => {
      const context = new ExecutionContextHost([
        {
          registeredClient: { partenaireId: 'partner' },
          params: { idSignalement },
        },
      ]);

      await expect(guard.canActivate(context)).rejects.toThrow(
        ForbiddenException,
      );
      expect(findCodeCommune).not.toHaveBeenCalled();
    },
  );
});
