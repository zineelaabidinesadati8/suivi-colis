<?php
namespace Database\Seeders;use Illuminate\Database\Seeder;use App\Models\User;use App\Models\Tarif;
class DatabaseSeeder extends Seeder {public function run():void{foreach([['Admin','admin@example.com','ADMIN'],['Demo Client','client@example.com','CLIENT'],['Demo Courier','livreur@example.com','LIVREUR']] as [$name,$email,$role])User::firstOrCreate(['email'=>$email],['name'=>$name,'password'=>'password','role'=>$role,'active'=>true]);Tarif::firstOrCreate(['label'=>'Standard 0.1-5kg'],['min_weight'=>0.1,'max_weight'=>5,'price'=>50,'active'=>true]);}}
