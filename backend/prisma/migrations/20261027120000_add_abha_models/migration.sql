-- AlterTable
ALTER TABLE `users` ADD COLUMN `isAbhaSkipped` BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE `abha_accounts` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `abhaNumber` VARCHAR(191) NOT NULL,
    `abhaAddress` VARCHAR(191) NOT NULL,
    `nameMasked` VARCHAR(191) NULL,
    `mobileMasked` VARCHAR(191) NULL,
    `gender` VARCHAR(191) NULL,
    `dob` VARCHAR(191) NULL,
    `status` ENUM('LINKED', 'UNLINKED') NOT NULL DEFAULT 'LINKED',
    `linkedVia` ENUM('LINK', 'CREATE') NOT NULL DEFAULT 'LINK',
    `linkedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `abha_accounts_userId_key`(`userId`),
    UNIQUE INDEX `abha_accounts_abhaNumber_key`(`abhaNumber`),
    UNIQUE INDEX `abha_accounts_abhaAddress_key`(`abhaAddress`),
    INDEX `abha_accounts_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `abha_consents` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `purpose` VARCHAR(191) NOT NULL,
    `consentText` TEXT NOT NULL,
    `version` VARCHAR(191) NOT NULL DEFAULT '1.0',
    `grantedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ipAddress` VARCHAR(191) NULL,
    `deviceInfo` VARCHAR(191) NULL,

    INDEX `abha_consents_userId_grantedAt_idx`(`userId`, `grantedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `abha_transactions` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `flowType` ENUM('LINK', 'CREATE') NOT NULL,
    `step` VARCHAR(191) NOT NULL,
    `abdmTxnId` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `attemptCount` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('PENDING', 'COMPLETED', 'EXPIRED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `abha_transactions_userId_status_expiresAt_idx`(`userId`, `status`, `expiresAt`),
    INDEX `abha_transactions_abdmTxnId_idx`(`abdmTxnId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `abha_accounts` ADD CONSTRAINT `abha_accounts_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `abha_consents` ADD CONSTRAINT `abha_consents_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `abha_transactions` ADD CONSTRAINT `abha_transactions_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
