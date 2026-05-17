import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { UsersService } from './users/users.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);

  // Créer un chef de projet admin par défaut
  try {
    await usersService.create({
      name: 'Administrateur',
      email: 'admin@gestion.fr',
      password: 'admin1234',
      role: 'chef_projet' as any,
      dailyRate: 800,
    } as any);
    console.log('Utilisateur admin créé: admin@gestion.fr / admin1234');
  } catch (e: any) {
    if (e.message?.includes('Email déjà utilisé')) {
      console.log('Admin déjà existant');
    } else {
      console.error(e.message);
    }
  }

  await app.close();
}

seed();
